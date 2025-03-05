from fastapi import APIRouter, Depends, HTTPException
from typing  import List
from app.db.supabase import supabase
from app.models.user import User
from app.models.friends_model import FriendshipRequest, FriendshipResponse
from app.core.security import get_current_user


router = APIRouter()


@router.get("/search", response_model=List[User])
async def search_users(query: str, current_user: User = Depends(get_current_user)):
    """
    Search for users by username, excluding the current user and bot accounts.
    Args:
        query (str): The search term used to find users.
        current_user (User): The authenticated user making the request.
    Returns:
        List[User]: A list of users matching the search query.
    """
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
    """
    Send a friend request to another user.
    Args:
        request: The friend request details containing the recipient's ID.
        user (User): The authenticated user sending the friend request.
    Returns:
        dict: A message indicating the request status along
        with the friendship request ID.
    Raises:
        HTTPException (400): If the user tries to add themselves or
        if a request already exists.
    """
    if user.id == request.friend_id:
        raise HTTPException(status_code=400, detail="Vous ne pouvez pas vous ajouter en ami")

    existing_request = supabase.from_("friendships").select("*").or_(
        f"and(user_id.eq.{user.id},friend_id.eq.{request.friend_id}),and(user_id.eq.{request.friend_id},friend_id.eq.{user.id})"
    ).execute()

    if existing_request.data:
        raise HTTPException(status_code=400, detail="Demande déjà envoyée ou amitié existante")

    friendship = {
        "user_id": user.id,
        "friend_id": request.friend_id,
        "status": "pending"
    }
    result = supabase.from_("friendships").insert(friendship).execute()
    return {"message": "Demande d'amis envoyée", "friendship_id": result.data[0]["id"]}


@router.get("/pending")
async def get_pending_requests(user: User = Depends(get_current_user)):
    """
    Retrieve all pending friend requests for the authenticated user.
    Args:
        user (User): The authenticated user receiving friend requests.
    Returns:
        list: A list of pending friend requests with sender usernames and
        request IDs.
    """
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
    """
    Accept or reject a friend request.
    Args:
        response (FriendshipResponse): Contains the friendship request ID and
        the chosen status.
        user (User): The authenticated user responding to the friend request.
    Returns:
        dict: A message indicating the request response.
    Raises:
        HTTPException (404): If the friend request is not found.
    """
    friendship = supabase.from_("friendships").select("*").eq("id", response.friendship_id).eq("friend_id", user.id).execute()
    if not friendship.data:
        raise HTTPException(status_code=404, detail="Demande introuvable")

    supabase.from_("friendships").update({"status": response.status}).eq("id", response.friendship_id).execute()
    return {"message": f"Demande d'amis {response.status}"}


@router.get("/friends", response_model=List[User])
async def get_friends(user: User = Depends(get_current_user)):
    """
    Retrieve a list of all friends of the authenticated user.
    Args:
        user (User): The authenticated user retrieving their friend list.
    Returns:
        List[User]: A list of friends with their IDs and usernames.
    """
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
