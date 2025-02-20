from fastapi import APIRouter, HTTPException, Depends
from app.core.security import get_current_user
from app.core.security import hash_password, verify_password, create_access_token
from app.db.supabase import supabase

router = APIRouter()


@router.get("/api/test_supabase")
async def test_supabase(current_user: str = Depends(get_current_user)):
    data = supabase.table('user').select('*').execute()
    return data


@router.post('/api/signup')
def signup(username: str, password: str):
    hased_password = hash_password(password)

    existing_user = supabase.table('user').select('id').eq('username', username).execute()
    if existing_user.data:
        raise HTTPException(status_code=400, detail="Username already exists")

    user_data = {
        "username": username,
        "password": hased_password
    }
    response = supabase.table('user').insert(user_data).execute()

    return {"message": "User created successfully"}


@router.post('/api/login')
def login(username: str, password: str):
    response = supabase.table('user').select('*').eq('username', username).execute()
    user = response.data

    if not user:
        raise HTTPException(status_code=400, detail="Invalid credentials")

    user_data = user[0]

    if not verify_password(password, user_data['password']):
        raise HTTPException(status_code=400, detail="Invalid credentials")

    token = create_access_token(data={"sub": username})

    return {"access_token": token, "token_type": "bearer"}
