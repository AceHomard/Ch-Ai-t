from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from typing import List

app = FastAPI()

# Liste des connexions WebSocket des utilisateurs
active_connections: List[WebSocket] = []

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    # Accepte la connexion WebSocket
    await websocket.accept()
    active_connections.append(websocket)
    
    try:
        while True:
            # Reçoit un message du client
            message = await websocket.receive_text()
            
            # Envoyer ce message à tous les autres clients connectés
            for connection in active_connections:
                if connection != websocket:
                    await connection.send_text(f"Message reçu : {message}")
    except WebSocketDisconnect:
        # Gère la déconnexion d'un utilisateur
        active_connections.remove(websocket)
        await websocket.close()
