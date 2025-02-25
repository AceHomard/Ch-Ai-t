from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing  import List
from app.db.supabase import supabase
from app.models.user import User
from app.core.security import get_current_user


router = APIRouter()


class FriendshipRequest(BaseModel):
    friend_id: str


class FriendshipResponse(BaseModel):
    friendship_id: str
    status: str


@router.get("/search", response_model=List[User])
async def search_users(query: str):
    result = supabase.from_("user").select("*").ilike("username", f"%{query}%").execute()
    return result.data


@router.post("/request")
async def send_friend_request(request: FriendshipRequest, user: User = Depends(get_current_user)):
    # Check if the user has already sent a friend request to the same user
    existing_request = supabase.from_("friendships").select("*").eq("user_id", user.id).eq("friend_id", request.friend_id).execute()
    if existing_request.data:
        raise HTTPException(status_code=400, detail="Demande déjà envoyée")

    # Create the friendship request
    friendship = {
        "user_id": user.id,
        "friend_id": request.friend_id,
        "status": "pending"
    }
    result = supabase.from_("friendships").insert(friendship).execute()
    return {"message": "Demande d'amis envoyée", "friendship_id": result.data[0]["id"]}


@router.get("/pending")
async def get_pending_requests(user: User = Depends(get_current_user)):
    # Get all pending requests where the current user is the recipient
    requests = supabase.from_("friendships").select("id, user_id, status").eq("friend_id", user.id).eq("status", "pending").execute()

    # Fetch the usernames of those who sent the request
    pending_requests = []
    for req in requests.data:
        sender = supabase.from_("user").select("username").eq("id", req["user_id"]).execute()
        if sender.data:
            pending_requests.append({
                "id": req["id"],
                "username": sender.data[0]["username"]
            })

    return pending_requests


@router.post("/response")
async def respond_to_friend_request(response: FriendshipResponse, user: User = Depends(get_current_user)):
    # Vérifier si la demande existe
    friendship = supabase.from_("friendships").select("*").eq("id", response.friendship_id).eq("friend_id", user.id).execute()
    if not friendship.data:
        raise HTTPException(status_code=404, detail="Demande introuvable")

    # Mettre à jour le statut de la demande
    supabase.from_("friendships").update({"status": response.status}).eq("id", response.friendship_id).execute()
    return {"message": f"Demande d'amis {response.status}"}
