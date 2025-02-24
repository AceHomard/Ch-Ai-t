from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Request
from typing import List
from pydantic import BaseModel

router = APIRouter()

# Définir un modèle pour ton message JSON
class Message(BaseModel):
    user: str
    text: str

# Stocker les connexions WebSocket des utilisateurs par salon
active_connections: dict[str, List[WebSocket]] = {}

@router.websocket("/ws/{room_id}")
async def websocket_endpoint(websocket: WebSocket, room_id: str):
    # Accéder aux cookies via websocket.cookies
    username = websocket.cookies.get("username")  # Récupère l'username du cookie

    await websocket.accept()

    if room_id not in active_connections:
        active_connections[room_id] = []
    active_connections[room_id].append(websocket)

    try:
        while True:
            # Recevoir un message JSON
            data = await websocket.receive_json()  # Attendre un message au format JSON
            message = Message(**data)  # Valider et créer un objet Message à partir des données reçues

            # Renvoi du message JSON à toutes les autres connexions dans la room
            for connection in active_connections[room_id]:
                if connection != websocket:  # Ne pas renvoyer à l'expéditeur
                    await connection.send_json(message.dict())  # Envoyer le message JSON

    except WebSocketDisconnect:
        active_connections[room_id].remove(websocket)
        if not active_connections[room_id]:  # Si la room est vide, on la supprime
            del active_connections[room_id]

