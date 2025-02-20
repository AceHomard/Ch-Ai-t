from fastapi import FastAPI, Depends, HTTPException
from pydantic import BaseModel
from .auth import hash_password, verify_password, create_access_token, get_current_user
from fastapi.middleware.cors import CORSMiddleware
from typing import Dict

app = FastAPI()

# Autoriser les requêtes depuis le frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Remplace "*" par ton domaine en prod
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Base de données fictive pour stocker les utilisateurs
fake_db: Dict[str, str] = {}

class UserRegister(BaseModel):
    email: str
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

@app.post("/api/register")
def register(user: UserRegister):
    if user.email in fake_db:
        raise HTTPException(status_code=400, detail="Email déjà utilisé")
    fake_db[user.email] = hash_password(user.password)
    return {"message": "Utilisateur créé"}

@app.post("/api/login")
def login(user: UserLogin):
    if user.email not in fake_db or not verify_password(user.password, fake_db[user.email]):
        raise HTTPException(status_code=401, detail="Identifiants incorrects")
    
    token = create_access_token({"sub": user.email})
    return {"access_token": token, "token_type": "bearer"}

@app.get("/protected")
def protected_route(current_user: str = Depends(get_current_user)):
    return {"message": f"Bienvenue {current_user}"}
