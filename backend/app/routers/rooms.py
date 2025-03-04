from fastapi import APIRouter, HTTPException, Query, Depends, Body
from typing import List
from app.models.room import RoomCreate, Room
from app.models.message import Message  # Crée un modèle Pydantic pour les messages
from app.db.supabase import supabase  # Assure-toi d'avoir une connexion à Supabase
from app.core.security import get_current_user
from app.models.user import User
router = APIRouter()


@router.get("/rooms", response_model=List[Room])
async def get_rooms(user: User = Depends(get_current_user)):
    try:
        # Récupérer la liste des rooms depuis Supabase
        response = supabase.from_("rooms").select("*").execute()
        
        if not response.data:
            return []  # Retourne une liste vide si aucune room n'est trouvée

        # Filtrer les rooms pour ne retourner que celles dont l'utilisateur fait partie
        rooms = [
            room for room in response.data 
            if str(user.id) in [str(uid) for uid in room.get("allowed_users", [])]
        ]
        
        return rooms
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la récupération des rooms: {str(e)}")


@router.post("/rooms", response_model=Room)
async def create_room(
    room: RoomCreate,
    user: User = Depends(get_current_user)
):
    """
    Crée une room et ajoute le créateur dans allowed_users.
    """
    data = room.dict()
    data["created_by"] = str(user.id)
    data["allowed_users"] = [str(user.id)]  # Le créateur est automatiquement autorisé

    response = supabase.from_("rooms").insert(data).execute()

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

@router.get("/rooms/{room_id}/check-access")
async def check_access(room_id: str, user: User = Depends(get_current_user)):
    room_response = supabase.from_("rooms").select("allowed_users").eq("id", room_id).execute()
    if not room_response.data:
        raise HTTPException(status_code=404, detail="Room not found")

    allowed_users = room_response.data[0].get("allowed_users", [])
    if str(user.id) not in allowed_users:
        raise HTTPException(status_code=403, detail="Access denied")

    return {"message": "Access granted"}


@router.post("/rooms/{room_id}/invite", response_model=Room)
async def invite_to_room(
    room_id: str, 
    friend_id: str = Body(..., embed=True),
    user: User = Depends(get_current_user)
):
    try:
        # Récupérer la room
        room_response = supabase.from_("rooms").select("*").eq("id", room_id).execute()
        if not room_response.data:
            raise HTTPException(status_code=404, detail="Room not found")
        room = room_response.data[0]
        
        # Vérifier que l'utilisateur connecté est autorisé à inviter (par exemple, est le créateur)
        if str(user.id) not in room["allowed_users"]:
            raise HTTPException(status_code=403, detail="Not allowed to invite users to this room")
        
        # Log : afficher la liste actuelle des allowed_users
        print(f"Room allowed_users avant mise à jour: {room.get('allowed_users', [])}")
        
        # Ajouter friend_id à allowed_users s'il n'est pas déjà présent
        allowed = set(room.get("allowed_users", []))
        if friend_id not in allowed:
            allowed.add(friend_id)
            update_response = supabase.from_("rooms").update({"allowed_users": list(allowed)}).eq("id", room_id).execute()
            if not update_response.data:
                raise HTTPException(status_code=400, detail="Erreur lors de la mise à jour de la room")
            room = update_response.data[0]
        
        print(f"Room allowed_users après mise à jour: {room.get('allowed_users', [])}")
        return room
    except Exception as e:
        print("Erreur dans invite_to_room:", e)
        raise HTTPException(status_code=500, detail=f"Erreur interne: {str(e)}")
