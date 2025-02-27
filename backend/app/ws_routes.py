from fastapi import APIRouter, WebSocket, WebSocketDisconnect, HTTPException
from typing import List
from app.models.message import Message
from app.db.supabase import supabase
from uuid import UUID
from app.core.security import get_current_user


router = APIRouter()
active_connections: dict[str, List[WebSocket]] = {}


@router.websocket("/ws/{room_id}")
async def websocket_endpoint(websocket: WebSocket, room_id: str):
    # Extraction du token depuis les query parameters
    token = websocket.query_params.get("token")
    if not token:
        await websocket.close(code=1008, reason="Token manquant")
        return

    try:
        # Authentification de l'utilisateur
        user = await get_current_user(token=token)
        user_id = str(user.id)
    except HTTPException as e:
        await websocket.close(code=e.status_code, reason=e.detail)
        return
    except Exception:
        await websocket.close(code=1008, reason="Token invalide")
        return

    # Vérification des permissions
    room_response = supabase.from_("rooms").select("allowed_users").eq("id", room_id).execute()
    if not room_response.data:
        await websocket.close(code=1008, reason="Room introuvable")
        return

    allowed_users = room_response.data[0].get("allowed_users", [])
    if user_id not in allowed_users:
        await websocket.close(code=1008, reason="Accès refusé")
        return

    # Connexion WebSocket
    await websocket.accept()

    # Gestion des connexions actives
    if room_id not in active_connections:
        active_connections[room_id] = []
    active_connections[room_id].append(websocket)

    try:
        while True:
            data = await websocket.receive_json()

            # Convertir room_id en UUID avant de créer l'objet Message
            data["room_id"] = str(UUID(data["room_id"]))  # Conversion de room_id en UUID

            # Récupérer l'user_id en utilisant l'username
            username = data["username"]
            user_response = supabase.from_("user").select("id").eq("username", username).execute()
            if user_response.data:
                user_id = user_response.data[0]["id"]
                data["user_id"] = user_id
            else:
                continue  # Ignorer le message si l'utilisateur n'est pas trouvé

            # Créer et valider le message
            message = Message(**data)  # Valider les données

            # 🔥 **Sauvegarde du message dans Supabase**
            response = supabase.from_("messages").insert({
                "room_id": message.room_id,
                "user_id": message.user_id,
                "username": message.username,
                "text": message.text,
                "created_at": message.created_at
            }).execute()

            # 🔥 **Diffuser le message à toutes les connexions dans la room**
            for connection in active_connections[room_id]:
                await connection.send_json({
                    "room_id": message.room_id,
                    "user_id": message.user_id,
                    "username": message.username,
                    "text": message.text,
                    "created_at": message.created_at
                })

    except WebSocketDisconnect:
        active_connections[room_id].remove(websocket)
        if not active_connections[room_id]:  # Si plus personne, supprimer la room active
            del active_connections[room_id]
