from fastapi import APIRouter, HTTPException, Depends, Response, Request
from app.core.config import settings
from app.core.security import ALGORITHM
import jwt
from jwt import PyJWTError
from app.core.security import hash_password, verify_password, create_access_token
from app.core.security import create_refresh_token, verify_token
from app.db.supabase import supabase
from fastapi.security import OAuth2PasswordBearer
from app.models.user import UserSignup


router = APIRouter()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/login")


@router.post('/api/signup')
def signup(user: UserSignup):
    """
    Register a new user in the system.
    Args:
        user: An instance of `UserSignup` containing `username` and `password`.
    Returns:
        dict: A success message confirming user creation.
    Raises:
        HTTPException: If the username already exists.
    """
    hashed_password = hash_password(user.password)
    existing_user = supabase.table('user').select('id').eq('username', user.username).execute()
    if existing_user.data:
        raise HTTPException(status_code=400, detail="Username already exists")

    user_data = {
        "username": user.username,
        "password": hashed_password
    }
    supabase.table('user').insert(user_data).execute()

    return {"message": "User created successfully, please log in"}


@router.post('/api/login')
def login(user: UserSignup, response: Response):
    """
    Authenticate a user and issue access/refresh tokens.
    Args:
        user: An instance of `UserSignup` containing `username` and `password`.
        response (Response): The response object to set cookies.
    Returns:
        dict: Access token and token type.
    Raises:
        HTTPException: If the credentials are invalid.
    """
    result = supabase.table('user').select('*').eq('username', user.username).execute()
    user_data = result.data

    if not user_data or not verify_password(user.password, user_data[0]['password']):
        raise HTTPException(status_code=400, detail="Invalid credentials")

    user_data = user_data[0]
    access_token = create_access_token({"sub": user.username})
    refresh_token = create_refresh_token({"sub": user.username})

    # Stocker le refresh token dans un cookie HttpOnly
    response.set_cookie(key="refresh_token",
                        value=refresh_token,
                        httponly=True,
                        secure=True,
                        partitioned=True,
                        samesite="None")
    return {"access_token": access_token, "token_type": "bearer"}


@router.post("/api/refresh")
def refresh_token(request: Request, response: Response):
    """
    Generate a new access token using the refresh token stored in cookies.
    Args:
        request (Request): The request object to extract cookies.
        response (Response): The response object.
    Returns:
        dict: A new access token.
    Raises:
        HTTPException: If the refresh token is missing or invalid.
    """
    refresh_token = request.cookies.get("refresh_token")

    if not refresh_token:
        raise HTTPException(status_code=401,
                            detail="No refresh token provided")

    try:
        payload = jwt.decode(refresh_token, settings.SECRET_KEY_JWT, algorithms=[ALGORITHM])
        username = payload.get("sub")
        if not username:
            raise HTTPException(status_code=401,
                                detail="Invalid refresh token")

        new_access_token = create_access_token({"sub": username})
        return {"access_token": new_access_token, "token_type": "bearer"}
    except PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")


@router.post('/api/logout')
def logout(response: Response):
    response.set_cookie(
        key="refresh_token",
        value="",
        expires="Thu, 01 Jan 1970 00:00:00 UTC",
        httponly=True,
        secure=True,
        partitioned=True,
        samesite="None"
    )
    return {"message": "Déconnexion réussie"}


@router.get("/api/me")
async def get_current_user(token: str = Depends(oauth2_scheme)):
    """
    Retrieve the currently authenticated user.
    Args:
        token (str): The access token provided via OAuth2.
    Returns:
        dict: The authenticated user's username and token.
    Raises:
        HTTPException: If the token is invalid.
    """
    username = verify_token(token)
    if username is None:
        raise HTTPException(status_code=401, detail="Invalid token")

    return {"username": username, "user_id": token}
