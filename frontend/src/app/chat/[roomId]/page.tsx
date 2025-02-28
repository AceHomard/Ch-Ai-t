"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, useRef, useContext } from "react";
import Rooms from "../../rooms";
import FriendsPage from "../../friends/page";
import api, { refreshToken } from "@/api/auth";
import { AuthContext } from "@/context/AuthContext";

interface Message {
    user: string;
    text: string;
}

interface RoomResponse {
    name: string;
}

interface MessageResponse {
    username: string;
    text: string;
}

export default function ChatRoom() {
    const params = useParams();
    const roomId = params?.roomId as string;
    const router = useRouter();
    const messagesEndRef = useRef<HTMLDivElement | null>(null);
    const authContext = useContext(AuthContext);

    const [socket, setSocket] = useState<WebSocket | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [message, setMessage] = useState("");
    const [username, setUsername] = useState<string | null>(null);
    const [roomName, setRoomName] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Récupérer username via /api/me avec le token du contexte
    useEffect(() => {
        if (authContext?.accessToken) {
            api.get("http://localhost:8000/api/me", {
                headers: { Authorization: `Bearer ${authContext.accessToken}` }
            })
                .then((res) => {
                    console.log("Réponse de /api/me:", res.data);
                    setUsername(res.data.username);
                })
                .catch((err) => console.error("Erreur récupération username:", err));
        }
    }, [authContext?.accessToken]);

    // Récupérer room et messages
    useEffect(() => {
        if (roomId && authContext?.accessToken) {
            api.get(`http://localhost:8000/rooms/${roomId}/check-access`, {
                headers: { Authorization: `Bearer ${authContext.accessToken}` }
            })
                .then(() => {
                    api.get<RoomResponse>(`http://localhost:8000/rooms/${roomId}`)
                        .then(res => {
                            setRoomName(res.data.name);
                            setIsLoading(false);
                        })
                        .catch(err => {
                            console.error("Erreur récupération room:", err);
                            setIsLoading(false);
                        });

                    api.get<MessageResponse[]>(`http://localhost:8000/rooms/${roomId}/messages`, { params: { limit: 10 } })
                        .then(res => {
                            const reversedMessages = res.data.reverse();
                            setMessages(reversedMessages.map(msg => ({
                                user: msg.username,
                                text: msg.text
                            })));
                        })
                        .catch(err => console.error("Erreur récupération messages:", err));
                })
                .catch(err => {
                    console.error("Accès refusé:", err);
                    router.push("/");
                });
        }
    }, [roomId, authContext?.accessToken]);

    // Setup WebSocket dès que roomId, username et token sont définis
    useEffect(() => {
        const setupWebSocket = async () => {
            if (!roomId || !username) return;

            // Utilisez directement le token du localStorage
            let token = localStorage.getItem("access_token");

            // Rafraîchir si nécessaire
            if (!token) {
                try {
                    token = await refreshToken();
                    authContext.setAccessToken(token);
                } catch (error) {
                    router.push("/login");
                    return;
                }
            }

            const ws = new WebSocket(`ws://localhost:8000/ws/${roomId}?token=${encodeURIComponent(token!)}`);

            ws.onopen = () => console.log("Connexion WebSocket ouverte", username);
            ws.onclose = (event) => { if (event.code === 1008) router.push("/"); };
            ws.onerror = (error) => { console.error("Erreur WebSocket", error); router.push("/"); };
            ws.onmessage = (event) => {
                const receivedMessage: MessageResponse = JSON.parse(event.data);
                if (receivedMessage.username !== username) {
                    setMessages(prev => [...prev, { user: receivedMessage.username, text: receivedMessage.text }]);
                }
            };

            setSocket(ws);
            return () => ws.close();
        };

        setupWebSocket();
    }, [roomId, username, authContext?.accessToken]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const sendMessage = () => {
        if (socket && message.trim() !== "" && username) {
            const msgData = { room_id: roomId, username, text: message, created_at: new Date().toISOString() };
            setMessages(prev => [...prev, { user: username, text: message }]);
            socket.send(JSON.stringify(msgData));
            setMessage("");
        }
    };

    if (!roomId || isLoading) return <p>Chargement...</p>;

    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4">
            <div className="flex w-full max-w-4xl gap-4">
                <Rooms />
                <div className="flex flex-col flex-grow border p-4 bg-white rounded shadow-lg">
                    <h1 className="text-2xl font-bold mb-4">Salon : {roomName}</h1>
                    <div className="border p-4 h-96 overflow-y-auto flex flex-col space-y-2">
                        {messages.map((msg, index) => {
                            console.log(`Message ${index}:`, msg.user, "vs", username);
                            return (
                                <div
                                    key={index}
                                    className={`p-2 my-2 rounded-md max-w-[80%] ${msg.user === username ? "ml-auto bg-blue-500 text-white" : "mr-auto bg-gray-200 text-black"}`}
                                >
                                    <strong>{msg.user}</strong>: {msg.text}
                                </div>
                            );
                        })}
                        <div ref={messagesEndRef} />
                    </div>
                    <div className="mt-4 flex">
                        <input
                            type="text"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                            placeholder="Écrivez un message..."
                            className="flex-grow p-2 border rounded bg-gray-200 text-black"
                        />
                        <button
                            onClick={sendMessage}
                            className="ml-2 bg-blue-500 text-white p-2 rounded hover:bg-blue-600"
                        >
                            Envoyer
                        </button>
                    </div>
                </div>
                <FriendsPage />
            </div>
        </div>
    );
}