from passlib.context import CryptContext
import jwt
from datetime import datetime, timedelta
from fastapi.security import OAuth2PasswordBearer
from app.db.supabase import supabase
from app.models.user import User
from jose import JWTError, jwt
from typing import Optional
from fastapi import HTTPException, Depends, status
from app.core.config import settings


oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/login")
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60
REFRESH_TOKEN_EXPIRE_DAYS = 7


def hash_password(password: str) -> str:
    """Hash a plain text password using bcrypt.
    Args:
        password: Plain text password to hash
    Returns:
        str: BCrypt hashed password
    """
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a plain password against a bcrypt hash.
    Args:
        plain_password: User-supplied password to verify
        hashed_password: Stored bcrypt hash to compare against
    Returns:
        bool: True if passwords match, False otherwise
    """
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    """Create a JWT access token with optional custom expiration.
    Args:
        data: Payload data to include in token
        expires_delta: Optional custom expiration time delta
    Returns:
        str: Encoded JWT access token
    """
    to_encode = data.copy()
    expire = datetime.now() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.SECRET_KEY_JWT, algorithm=ALGORITHM)


def create_refresh_token(data: dict):
    """Create a JWT refresh token with fixed expiration.
    Args:
        data: Payload data to include in token
    Returns:
        str: Encoded JWT refresh token
    """
    expire = datetime.now() + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    data.update({"exp": expire})
    return jwt.encode(data, settings.SECRET_KEY_JWT, algorithm=ALGORITHM)


def verify_token(token: str):
    """Validate and decode a JWT token.
    Args:
        token: JWT token to validate
    Returns:
        Optional[str]: Extracted subject (user ID) if valid 
    Raises:
        HTTPException: 401 error if token is invalid/expired
    """
    try:
        payload = jwt.decode(token, settings.SECRET_KEY_JWT, algorithms=[ALGORITHM])
        return payload.get("sub")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")


async def get_current_user(token: str = Depends(oauth2_scheme)):
    """FastAPI dependency to get authenticated user from JWT.
    Args:
        token: JWT access token from request
    Returns:
        User: Authenticated user object
    Raises:
        HTTPException: 401 error for invalid/missing credentials
    """
    try:
        payload = jwt.decode(token, settings.SECRET_KEY_JWT, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

        # Fetch full user data from Supabase
        result = supabase.from_("user").select("*").eq("username", user_id).execute()
        user_data = result.data
        if not user_data:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
        return User(**user_data[0])  # Return full User object
    except JWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
