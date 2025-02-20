from pydantic import BaseModel, EmailStr, Field


class User(BaseModel):
    username: str
    email: str


class UserSignup(BaseModel):
    username: str = Field(..., min_length=3, max_length=15)
    email: EmailStr
    password: str = Field(..., min_length=8)
