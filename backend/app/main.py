from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth


app = FastAPI()

# Autoriser les requêtes depuis le frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Remplace "*" par ton domaine en prod
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
