from fastapi import APIRouter, WebSocket, WebSocketDisconnect, HTTPException
from typing import List
from app.models.message import Message
from app.db.supabase import supabase
from uuid import UUID
from app.core.security import get_current_user
from app.core.config import settings
from mistralai import Mistral


router = APIRouter()
active_connections: dict[str, List[WebSocket]] = {}


async def check_mistral_user():
    mistral_user_result = supabase.from_("user").select("id").eq("username", "Mistral").execute()
    if mistral_user_result.data and len(mistral_user_result.data) > 0:
        mistral_user_id = mistral_user_result.data[0]["id"]
    else:
        create_result = supabase.from_("user").insert({
            "username": settings.MISTRAL_LOGIN,
            "password": settings.MISTRAL_PASSWORD
        }).execute()
        mistral_user_id = create_result.data[0]["id"]
    return mistral_user_id


async def call_mistral_api(prompt: str) -> str:
    api_key = settings.MISTRAL_API_KEY
    model = "mistral-large-latest"
    client = Mistral(api_key=api_key)

    chat_response = client.chat.complete(
        model=model,
        messages=[
            {
                "role": "user",
                "content": prompt,
            },
        ]
    )
    return (chat_response.choices[0].message.content)


@router.websocket("/ws/{room_id}")
async def websocket_endpoint(websocket: WebSocket, room_id: str):
    token = websocket.query_params.get("token")
    if not token:
        await websocket.close(code=1008, reason="Token manquant")
        return

    try:
        user = await get_current_user(token=token)
        user_id = str(user.id)
    except HTTPException as e:
        await websocket.close(code=e.status_code, reason=e.detail)
        return
    except Exception:
        await websocket.close(code=1008, reason="Token invalide")
        return

    room_response = supabase.from_("rooms").select("allowed_users").eq("id", room_id).execute()
    if not room_response.data:
        await websocket.close(code=1008, reason="Room introuvable")
        return

    allowed_users = room_response.data[0].get("allowed_users", [])
    if user_id not in allowed_users:
        await websocket.close(code=1008, reason="Accès refusé")
        return

    await websocket.accept()

    if room_id not in active_connections:
        active_connections[room_id] = []
    active_connections[room_id].append(websocket)

    try:
        while True:
            data = await websocket.receive_json()

            data["room_id"] = str(UUID(data["room_id"]))
            username = data["username"]
            user_response = supabase.from_("user").select("id").eq("username", username).execute()
            if user_response.data:
                user_id = user_response.data[0]["id"]
                data["user_id"] = user_id
            else:
                continue

            message = Message(**data)

            supabase.from_("messages").insert({
                "room_id": message.room_id,
                "user_id": message.user_id,
                "username": message.username,
                "text": message.text,
                "created_at": message.created_at
            }).execute()

            for connection in active_connections[room_id]:
                await connection.send_json({
                    "room_id": message.room_id,
                    "user_id": message.user_id,
                    "username": message.username,
                    "text": message.text,
                    "created_at": message.created_at
                })

            if data.get("text", "").startswith("/mistral"):
                prompt = data["text"].replace("/mistral", "").strip()
                if prompt:
                    try:
                        ai_response_text = await call_mistral_api(prompt)
                    except Exception as e:
                        ai_response_text = f"Error from Mistral: {str(e)}"
                    mistral_id = await check_mistral_user()
                    ai_message = {
                        "room_id": data["room_id"],
                        "user_id": mistral_id,
                        "username": "Mistral",
                        "text": ai_response_text,
                        "created_at": data.get("created_at")
                    }

                    supabase.from_("messages").insert(ai_message).execute()
                    for connection in active_connections[room_id]:
                        await connection.send_json(ai_message)

    except WebSocketDisconnect:
        active_connections[room_id].remove(websocket)
        if not active_connections[room_id]:
            del active_connections[room_id]
