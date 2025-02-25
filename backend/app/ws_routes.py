from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from typing import List
from app.models.message import Message
from app.db.supabase import supabase
from uuid import UUID
from datetime import datetime

router = APIRouter()
active_connections: dict[str, List[WebSocket]] = {}


@router.websocket("/ws/{room_id}")
async def websocket_endpoint(websocket: WebSocket, room_id: str):
    print(f"Nouvelle connexion WebSocket pour la room {room_id}")
    await websocket.accept()

    if room_id not in active_connections:
        active_connections[room_id] = []
    active_connections[room_id].append(websocket)

    try:
        while True:
            # Recevoir un message JSON
            data = await websocket.receive_json()
            print(f"Message reçu: {data}")

            # Convertir room_id en UUID avant de créer l'objet Message
            data["room_id"] = str(UUID(data["room_id"]))  # Conversion de room_id en UUID

            # Récupérer l'user_id en utilisant l'username
            username = data["username"]
            user_response = supabase.from_("user").select("id").eq("username", username).execute()
            if user_response.data:
                user_id = user_response.data[0]["id"]
                data["user_id"] = user_id
            else:
                print(f"Utilisateur avec le username {username} non trouvé.")
                continue  # Ignorer le message si l'utilisateur n'est pas trouvé

            # Créer et valider le message
            message = Message(**data)  # Valider les données
            print(f"Message validé: {message}")

            # 🔥 **Sauvegarde du message dans Supabase**
            response = supabase.from_("messages").insert({
                "room_id": message.room_id,
                "user_id": message.user_id,
                "username": message.username,
                "text": message.text,
                "created_at": message.created_at
            }).execute()
            print(f"Message sauvegardé: {response}")

            # 🔥 **Diffuser le message à toutes les connexions dans la room**
            for connection in active_connections[room_id]:
                print(f"Envoi du message à {connection}")
                await connection.send_json({
                    "room_id": message.room_id,
                    "user_id": message.user_id,
                    "username": message.username,
                    "text": message.text,
                    "created_at": message.created_at
                })

    except WebSocketDisconnect:
        print(f"Déconnexion WebSocket pour la room {room_id}")
        active_connections[room_id].remove(websocket)
        if not active_connections[room_id]:  # Si plus personne, supprimer la room active
            del active_connections[room_id]
        print(f"Connexion fermée pour {room_id}")