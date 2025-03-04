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
async def search_users(query: str, current_user: User = Depends(get_current_user)):
    mistral_username = "Mistral"
    result = (
        supabase.from_("user")
        .select("*")
        .ilike("username", f"%{query}%")
        .neq("id", current_user.id)
        .neq("username", mistral_username)
        .execute()
    )
    return result.data


@router.post("/request")
async def send_friend_request(request: FriendshipRequest, user: User = Depends(get_current_user)):
    if user.id == request.friend_id:
        raise HTTPException(status_code=400, detail="Vous ne pouvez pas vous ajouter en ami")

    # Check if a friendship already exists in either direction
    existing_request = supabase.from_("friendships").select("*").or_(
        f"and(user_id.eq.{user.id},friend_id.eq.{request.friend_id}),and(user_id.eq.{request.friend_id},friend_id.eq.{user.id})"
    ).execute()

    if existing_request.data:
        raise HTTPException(status_code=400, detail="Demande déjà envoyée ou amitié existante")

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
    requests = supabase.from_("friendships").select("id, user_id, status").eq("friend_id", user.id).eq("status", "pending").execute()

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
    friendship = supabase.from_("friendships").select("*").eq("id", response.friendship_id).eq("friend_id", user.id).execute()
    if not friendship.data:
        raise HTTPException(status_code=404, detail="Demande introuvable")

    supabase.from_("friendships").update({"status": response.status}).eq("id", response.friendship_id).execute()
    return {"message": f"Demande d'amis {response.status}"}


@router.get("/friends", response_model=List[User])
async def get_friends(user: User = Depends(get_current_user)):
    result = supabase.from_("friendships").select("*").or_(
        f"user_id.eq.{user.id},friend_id.eq.{user.id}"
    ).eq("status", "accepted").execute()

    unique_friend_ids = set()
    friends = []

    for friendship in result.data:
        friend_id = (
            friendship["friend_id"]
            if friendship["user_id"] == user.id
            else friendship["user_id"]
        )

        if friend_id not in unique_friend_ids:
            unique_friend_ids.add(friend_id)

            friend_data = supabase.from_("user").select("id, username").eq("id", friend_id).single().execute()
            if friend_data.data:
                friends.append(friend_data.data)

    return friends
