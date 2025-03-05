from pydantic import BaseModel


class FriendshipRequest(BaseModel):
    friend_id: str


class FriendshipResponse(BaseModel):
    friendship_id: str
    status: str
