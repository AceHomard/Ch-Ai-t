from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from app.models.message import Message
from app.db.supabase import supabase

router = APIRouter()

@router.websocket("/ws/{room_id}")
async def websocket_endpoint(websocket: WebSocket, room_id: str):
    await websocket.accept()
    while True:
        try:
            data = await websocket.receive_json()
            message = Message(**data)
            # Stocker le message dans la base de données
            supabase.from_("messages").insert(message.dict()).execute()
            # Diffuser le message à tous les utilisateurs connectés
            await websocket.send_json(message.dict())
        except WebSocketDisconnect:
            break