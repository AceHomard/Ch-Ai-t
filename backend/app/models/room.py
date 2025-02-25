from pydantic import BaseModel
from uuid import UUID  # Import UUID pour le type approprié

class RoomCreate(BaseModel):
    name: str
    created_by: str  # Utilisateur qui a créé la room

class Room(RoomCreate):
    id: UUID  # Utilisation de UUID au lieu de str
