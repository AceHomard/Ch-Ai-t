from fastapi import APIRouter, WebSocket, WebSocketDisconnect, HTTPException
from typing import List
from app.models.message import Message
from app.db.supabase import supabase

router = APIRouter()
active_connections: dict[str, List[WebSocket]] = {}

@router.websocket("/ws/{room_id}")
async def websocket_endpoint(websocket: WebSocket, room_id: str):
    await websocket.accept()

    try:
        # Récupérer l'user_id à partir du token d'accès ou de l'username
        username = None
        data = await websocket.receive_json()
        username = data.get("username")
        user_response = supabase.from_("user").select("id").eq("username", username).execute()

        if not user_response.data:
            raise HTTPException(status_code=403, detail="User not found or not authorized")

        user_id = user_response.data[0]["id"]

        # Récupérer la room depuis Supabase
        room_response = supabase.from_("rooms").select("*").eq("id", room_id).execute()

        if not room_response.data:
            raise HTTPException(status_code=404, detail="Room not found")

        room = room_response.data[0]
        print(f"User ID: {user_id}")
        print(f"Allowed Users: {room['allowed_users']}")
        if user_id not in room["allowed_users"]:
            print("User not authorized")
            raise HTTPException(status_code=403, detail="User not authorized to join this room")


        # Si l'utilisateur est autorisé, ajoute la connexion à la liste des connexions actives
        if room_id not in active_connections:
            active_connections[room_id] = []
        active_connections[room_id].append(websocket)

        while True:
            data = await websocket.receive_json()

            # Gérer le message comme d'habitude...
            message = Message(**data)
            response = supabase.from_("messages").insert({
                "room_id": message.room_id,
                "user_id": message.user_id,
                "username": message.username,
                "text": message.text,
                "created_at": message.created_at
            }).execute()

            # Diffuser le message aux autres utilisateurs
            for connection in active_connections[room_id]:
                await connection.send_json({
                    "room_id": message.room_id,
                    "user_id": message.user_id,
                    "username": message.username,
                    "text": message.text,
                    "created_at": message.created_at
                })

    except WebSocketDisconnect:
        # Gérer la déconnexion en vérifiant d'abord si la room existe dans les connexions actives
        if room_id in active_connections:
            try:
                active_connections[room_id].remove(websocket)
                if not active_connections[room_id]:  # Si plus personne, supprimer la room active
                    del active_connections[room_id]
            except ValueError:
                pass  # Ignore si la connexion WebSocket n'existe plus dans la liste
        else:
            pass  # La room n'existe pas, rien à faire

    except Exception as e:
        # Fermer la connexion si l'utilisateur n'est pas autorisé
        await websocket.close()
        raise HTTPException(status_code=403, detail=f"WebSocket connection error: {str(e)}")