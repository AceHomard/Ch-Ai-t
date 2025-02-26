from fastapi import APIRouter, HTTPException, Query
from typing import List
from app.models.room import RoomCreate, Room
from app.models.message import Message  # Crée un modèle Pydantic pour les messages
from app.db.supabase import supabase  # Assure-toi d'avoir une connexion à Supabase

router = APIRouter()

@router.get("/rooms", response_model=List[Room])
async def get_rooms():
    try:
        # Récupérer la liste des rooms depuis Supabase
        response = supabase.from_("rooms").select("*").execute()
        if not response.data:
            return []  # Retourne une liste vide si aucune room n'est trouvée
        return response.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la récupération des rooms: {str(e)}")

@router.post("/rooms", response_model=Room)
async def create_room(room: RoomCreate):
    # Insérer la room dans la table "rooms" de Supabase
    response = supabase.from_("rooms").insert(room.dict()).execute()

    if response.data:
        return response.data[0]
    else:
        raise HTTPException(status_code=400, detail="Erreur lors de la création de la room")

@router.get("/rooms/{room_id}", response_model=Room)
async def get_room(room_id: str):
    try:
        # Récupérer une room spécifique depuis Supabase
        response = supabase.from_("rooms").select("*").eq("id", room_id).execute()
        if not response.data:
            raise HTTPException(status_code=404, detail="Room not found")
        return response.data[0]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la récupération de la room: {str(e)}")


@router.get("/rooms/{room_id}/messages", response_model=List[Message])
async def get_messages(
    room_id: str,
    limit: int = Query(10, description="Nombre de messages à récupérer"),
    offset: int = Query(0, description="Offset pour la pagination"),
):
    try:
        response = (
            supabase.from_("messages")
            .select("*")
            .eq("room_id", room_id)
            .order("created_at", desc=True)  # Mettre `desc=False` pour du plus ancien au plus récent
            .range(offset, offset + limit - 1)
            .execute()
        )
        return response.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la récupération des messages: {str(e)}")
