from fastapi import APIRouter, HTTPException, Depends
from app.core.security import get_current_user
from app.core.security import hash_password, verify_password, create_access_token
from app.db.supabase import supabase
from pydantic import BaseModel


# Définition du modèle Pydantic
class UserSignup(BaseModel):
    username: str
    password: str


router = APIRouter()


@router.get("/api/test_supabase")
async def test_supabase(current_user: str = Depends(get_current_user)):
    data = supabase.table('user').select('*').execute()
    return data


@router.post('/api/signup')
def signup(user: UserSignup):
    print(user.username, user.password)  # Vérifie que les données sont bien reçues

    hashed_password = hash_password(user.password)

    existing_user = supabase.table('user').select('id').eq('username', user.username).execute()
    if existing_user.data:
        raise HTTPException(status_code=400, detail="Username already exists")

    user_data = {
        "username": user.username,
        "password": hashed_password
    }
    response = supabase.table('user').insert(user_data).execute()

    return {"message": "User created successfully"}


@router.post('/api/login')
def login(user: UserSignup):
    response = supabase.table('user').select('*').eq('username', user.username).execute()
    user_data = response.data

    if not user_data:
        raise HTTPException(status_code=400, detail="Invalid credentials")

    user_data = user_data[0]  # Récupérer le premier utilisateur trouvé

    if not verify_password(user.password, user_data['password']):
        raise HTTPException(status_code=400, detail="Invalid credentials")

    token = create_access_token(data={"sub": user.username})

    return {"access_token": token, "token_type": "bearer"}