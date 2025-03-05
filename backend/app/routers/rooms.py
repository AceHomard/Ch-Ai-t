from fastapi import APIRouter, HTTPException, Query, Depends, Body
from typing import List
from app.models.room import RoomCreate, Room
from app.models.message import Message
from app.db.supabase import supabase
from app.core.security import get_current_user
from app.models.user import User
router = APIRouter()


@router.get("/rooms", response_model=List[Room])
async def get_rooms(user: User = Depends(get_current_user)):
    """
    Retrieve all rooms the authenticated user has access to.
    Args:
        user (User): The authenticated user.
    Returns:
        List[Room]: A list of rooms the user can access.
    Raises:
        HTTPException (500): If an error occurs during retrieval.
    """
    try:
        response = supabase.from_("rooms").select("*").execute()

        if not response.data:
            return []

        rooms = [
            room for room in response.data 
            if str(user.id) in [str(uid) for uid in room.get("allowed_users", [])]
        ]

        return rooms
    except Exception as e:
        raise HTTPException(status_code=500,
                            detail=f"Erreur lors de la récupération des rooms: {str(e)}")


@router.post("/rooms", response_model=Room)
async def create_room(
    room: RoomCreate,
    user: User = Depends(get_current_user)
):
    """
    Create a new room and add the creator to allowed_users.
    Args:
        room (RoomCreate): The room details.
        user (User): The authenticated user creating the room.
    Returns:
        Room: The created room.
    Raises:
        HTTPException (400): If the room creation fails.
    """
    data = room.dict()
    data["created_by"] = str(user.id)
    data["allowed_users"] = [str(user.id)]

    response = supabase.from_("rooms").insert(data).execute()

    if response.data:
        return response.data[0]
    else:
        raise HTTPException(status_code=400,
                            detail="Erreur lors de la création de la room")


@router.get("/rooms/{room_id}", response_model=Room)
async def get_room(room_id: str):
    """
    Retrieve a specific room by ID.
    Args:
        room_id (str): The ID of the room.
    Returns:
        Room: The room details.
    Raises:
        HTTPException (404): If the room is not found.
        HTTPException (500): If an error occurs during retrieval.
    """
    try:
        response = supabase.from_("rooms").select("*").eq("id", room_id).execute()
        if not response.data:
            raise HTTPException(status_code=404, detail="Room not found")
        return response.data[0]
    except Exception as e:
        raise HTTPException(status_code=500,
                            detail=f"Erreur lors de la récupération de la room: {str(e)}")


@router.get("/rooms/{room_id}/messages", response_model=List[Message])
async def get_messages(
    room_id: str,
    limit: int = Query(10, description="Nombre de messages à récupérer"),
    offset: int = Query(0, description="Offset pour la pagination"),
):
    """
    Retrieve messages from a specific room.

    Args:
        room_id (str): The ID of the room.
        limit (int, optional): Number of messages to retrieve (default: 10).
        offset (int, optional): Pagination offset (default: 0).
    Returns:
        List[Message]: A list of messages from the room.
    Raises:
        HTTPException (500): If an error occurs during retrieval.
    """
    try:
        response = (
            supabase.from_("messages")
            .select("*")
            .eq("room_id", room_id)
            .order("created_at", desc=True)
            .range(offset, offset + limit - 1)
            .execute()
        )
        return response.data
    except Exception as e:
        raise HTTPException(status_code=500,
                            detail=f"Erreur lors de la récupération des messages: {str(e)}")


@router.get("/rooms/{room_id}/check-access")
async def check_access(room_id: str, user: User = Depends(get_current_user)):
    """
    Check if the authenticated user has access to a specific room.
    Args:
        room_id (str): The ID of the room.
        user (User): The authenticated user.
    Returns:
        dict: A message indicating access status.
    Raises:
        HTTPException (404): If the room is not found.
        HTTPException (403): If access is denied.
    """
    room_response = supabase.from_("rooms").select("allowed_users").eq("id", room_id).execute()
    if not room_response.data:
        raise HTTPException(status_code=404, detail="Room not found")

    allowed_users = room_response.data[0].get("allowed_users", [])
    if str(user.id) not in allowed_users:
        raise HTTPException(status_code=403, detail="Access denied")

    return {"message": "Access granted"}


@router.post("/rooms/{room_id}/invite", response_model=Room)
async def invite_to_room(room_id: str, friend_id: str = Body(..., embed=True), user: User = Depends(get_current_user)):
    """
    Invite a user to a room.
    Args:
        room_id (str): The ID of the room.
        friend_id (str): The ID of the user to invite.
        user (User): The authenticated user sending the invitation.
    Returns:
        Room: The updated room with the new user added.
    Raises:
        HTTPException (404): If the room is not found.
        HTTPException (403): If the user is not allowed to invite others.
        HTTPException (400): If updating the room fails.
        HTTPException (500): If an internal error occurs.
    """
    try:
        room_response = supabase.from_("rooms").select("*").eq("id", room_id).execute()
        if not room_response.data:
            raise HTTPException(status_code=404, detail="Room not found")
        room = room_response.data[0]

        if str(user.id) not in room["allowed_users"]:
            raise HTTPException(status_code=403,
                                detail="Not allowed to invite users")

        allowed = set(room.get("allowed_users", []))
        if friend_id not in allowed:
            allowed.add(friend_id)
            update_response = supabase.from_("rooms").update({"allowed_users": list(allowed)}).eq("id", room_id).execute()
            if not update_response.data:
                raise HTTPException(status_code=400,
                                    detail="Error updating room")
            room = update_response.data[0]

        return room
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"intern error: {str(e)}")
