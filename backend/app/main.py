from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, friends
from typing import List
from app.ws_routes import router as websocket_router

app = FastAPI()
app.include_router(websocket_router)

# Autoriser les requêtes depuis le frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Remplace "*" par ton domaine en prod
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(auth.router)
app.include_router(friends.router, prefix="/friends")


# Stocker les connexions WebSocket actives
active_connections: List[WebSocket] = []

@app.websocket("/ws/{room_id}")
async def websocket_endpoint(websocket: WebSocket, room_id: str):
    await websocket.accept()
    active_connections.append(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            # Ici on pourra modérer avec vLLM avant de diffuser
            for connection in active_connections:
                await connection.send_text(data)
    except WebSocketDisconnect:
        active_connections.remove(websocket)


# @app.get("/rooms")
# async def get_rooms():
#     async with httpx.AsyncClient() as client:
#         response = await client.get(
#             f"{settings.SUPABASE_URL}/rest/v1/rooms",
#             headers={"apikey": settings.SUPABASE_KEY, "Authorization": f"Bearer {settings.SUPABASE_KEY}"}
#         )
#     return response.json()