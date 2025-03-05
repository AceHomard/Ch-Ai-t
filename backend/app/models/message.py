from pydantic import BaseModel
from datetime import datetime


class Message(BaseModel):
    """
    Represents a chat message sent within a room.

    Attributes:
        room_id (str): The identifier of the chat room.
        user_id (str): The identifier of the user who sent the message.
        username (str): The username of the sender.
        text (str): The content of the message.
        created_at (str): The creation timestamp in ISO 8601 format.
                    This is kept as a string because Supabase expects a string.
    """
    room_id: str
    user_id: str
    username: str
    text: str
    created_at: str  # Keep it as a string because Supabase expects a string.

    def __init__(self, **data):
        # Convert the `created_at` field to an ISO string if it's not already.
        if isinstance(data.get("created_at"), str):
            # If it's a string, just
            pass
        else:
            # If it's a datetime object, convert it to an ISO string.
            data["created_at"] = data.get("created_at", datetime.now()).isoformat()

        super().__init__(**data)
