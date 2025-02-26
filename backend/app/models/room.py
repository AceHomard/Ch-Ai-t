# app/models/room.py
from pydantic import BaseModel
from typing import List
from uuid import UUID
from datetime import datetime

class RoomCreate(BaseModel):
    name: str

class Room(RoomCreate):
    id: UUID
    created_by: UUID
    allowed_users: List[UUID] = []
    created_at: datetime
