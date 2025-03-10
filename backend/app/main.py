from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, friends, rooms
from app.ws_routes import router as websocket_router

app = FastAPI()

# Authorize requests from the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://ch-a-it.vercel.app"],  # Change this to your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include all routers
app.include_router(websocket_router)
app.include_router(auth.router)
app.include_router(rooms.router)
app.include_router(friends.router, prefix="/friends")
