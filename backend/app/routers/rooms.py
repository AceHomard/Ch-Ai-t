from backend import app
from pydantic import BaseModel
from app.core.config import settings
import httpx


class RoomCreate(BaseModel):
    name: str

@app.post("/rooms")
async def create_room(room: RoomCreate):
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{settings.SUPABASE_URL}/rest/v1/rooms",
            json={"name": room.name},
            headers={
                "apikey": settings.SUPABASE_KEY,
                "Authorization": f"Bearer {settings.SUPABASE_KEY}",
                "Content-Type": "application/json",
                "Prefer": "return=minimal"  # Permet d'éviter de renvoyer toute la DB
            }
        )
    return {"message": "Salon créé"}
