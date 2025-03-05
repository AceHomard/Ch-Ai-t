from pydantic import BaseModel


class User(BaseModel):
    username: str
    id: str


class UserSignup(BaseModel):
    username: str
    password: str
