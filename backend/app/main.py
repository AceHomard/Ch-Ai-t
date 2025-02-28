from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, friends, rooms
from app.ws_routes import router as websocket_router

app = FastAPI()

# Autoriser les requêtes depuis le frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # En prod, remplace par ton domaine
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensuite, inclure tes routes
app.include_router(websocket_router)
app.include_router(auth.router)
app.include_router(rooms.router)
app.include_router(friends.router, prefix="/friends")
