from pydantic import BaseModel
from datetime import datetime

class Message(BaseModel):
    room_id: str
    user_id: str
    username: str
    text: str
    created_at: str  # Gardons-le comme str, car Supabase attend une chaîne pour ce champ.

    def __init__(self, **data):
        # Si `created_at` est une chaîne déjà, on la laisse. Sinon, on la convertit en string.
        if isinstance(data.get("created_at"), str):
            # Si c'est déjà une chaîne, on la garde telle quelle.
            pass
        else:
            # Si ce n'est pas une chaîne, on le convertit en format ISO string.
            data["created_at"] = data.get("created_at", datetime.now()).isoformat()
        
        super().__init__(**data)
