from fastapi import APIRouter, HTTPException
from app.core.security import hash_password
from app.db.supabase import supabase

router = APIRouter()


@router.get("/api/test_supabase")
async def test_supabase():
    data = supabase.table('user').select('*').execute()
    return data


@router.post('/api/signup')
def signup(username: str, password: str):
    hased_password = hash_password(password)
    user_data = {
        "username": username,
        "password": hased_password
    }
    response = supabase.table('user').insert(user_data).execute()

    if response['status'] != 201:
        raise HTTPException(status_code=400, detail="Failed to create user")

    return {"message": "User created successfully"}
