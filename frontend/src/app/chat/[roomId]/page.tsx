"use client";

import { useParams } from "next/navigation";
import { useState, useEffect } from "react";
import axios, { AxiosResponse, AxiosError } from "axios";
import { useRouter } from "next/navigation";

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

    const [socket, setSocket] = useState<WebSocket | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [message, setMessage] = useState("");
    const [username, setUsername] = useState<string | null>(null);
    const [roomName, setRoomName] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Récupérer l'username et le nom de la room
    useEffect(() => {
        const getAccessToken = () => localStorage.getItem("access_token");

        // Récupération de l'username
        const accessToken = getAccessToken();
        if (accessToken) {
            fetch("http://localhost:8000/api/me", {
                headers: { Authorization: `Bearer ${accessToken}` }
            })
                .then((res: Response) => res.json())
                .then((data: { username: string }) => setUsername(data.username))
                .catch((err: Error) => console.error("Erreur récupération username:", err));
        }

        // Récupération du nom de la room
        if (roomId) {
            // Vérifier l'accès à la room
            axios.get(`http://localhost:8000/rooms/${roomId}/check-access`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("access_token")}` }
            })
                .then(() => {
                    // Charger le nom de la room et les messages
                    axios.get(`http://localhost:8000/rooms/${roomId}`)
                        .then(res => {
                            setRoomName(res.data.name);
                            setIsLoading(false);
                        })
                        .catch(err => {
                            console.error("Erreur récupération room:", err);
                            setIsLoading(false);
                        });

                    axios.get(`http://localhost:8000/rooms/${roomId}/messages`, { params: { limit: 10 } })
                        .then(res => {
                            const reversedMessages = res.data.reverse();
                            setMessages(reversedMessages.map((msg: any) => ({
                                user: msg.username,
                                text: msg.text
                            })));
                        })
                        .catch(err => console.error("Erreur récupération messages:", err));
                })
                .catch(err => {
                    console.error("Accès refusé:", err);
                    router.push("/"); // Rediriger vers la page d'accueil
                });
        }
    }, [roomId]);

    // Connexion WebSocket
    useEffect(() => {
        if (roomId && username) {
            const token = encodeURIComponent(localStorage.getItem("access_token") || "");
            const ws = new WebSocket(`ws://localhost:8000/ws/${roomId}?token=${token}`);

            ws.onopen = () => {
                console.log("Connection ouverte", username);
            };

            ws.onclose = (event) => {
                if (event.code === 1008) {
                    router.push("/");
                }
            };

            ws.onerror = (error) => {
                console.error("Erreur WebSocket", error);
                router.push("/");
            };

            ws.onmessage = (event) => {
                const receivedMessage: MessageResponse = JSON.parse(event.data);

                // On ajoute seulement les messages des autres utilisateurs
                if (receivedMessage.username !== username) {
                    setMessages(prev => [...prev, {
                        user: receivedMessage.username,
                        text: receivedMessage.text
                    }]);
                }
            };

            setSocket(ws);
            return () => ws.close();
        }
    }, [roomId, username]);

    const sendMessage = () => {
        if (socket && message.trim() !== "" && username) {
            const msgData = {
                room_id: roomId,
                username: username,
                text: message,
                created_at: new Date().toISOString(),
            };

            // Ajouter immédiatement le message dans l'état avant envoi pour l'afficher tout de suite
            setMessages((prev) => [...prev, { user: username, text: message }]);

            // Envoi du message via WebSocket
            socket.send(JSON.stringify(msgData));

            setMessage(""); // Réinitialise le message après envoi
        }
    };

    if (!roomId || isLoading) return <p>Chargement...</p>;

    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4">
            <h1 className="text-2xl font-bold mb-4">Salon : {roomName}</h1>

            <div className="border p-4 w-full max-w-md h-64 overflow-y-auto flex flex-col space-y-2">
                {messages.map((msg, index) => (
                    <div
                        key={index}
                        className={`p-2 my-2 rounded-md max-w-[80%] ${msg.user === username
                            ? "ml-auto bg-blue-500 text-white"
                            : "mr-auto bg-gray-200 text-black"}`}
                    >
                        <strong>{msg.user}</strong>: {msg.text}
                    </div>
                ))}
            </div>

            <div className="mt-4 w-full max-w-md">
                <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                    placeholder="Écrivez un message..."
                    className="w-full p-2 border rounded bg-gray-200 text-black"
                />
                <button
                    onClick={sendMessage}
                    className="mt-2 w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600"
                >
                    Envoyer
                </button>
            </div>
        </div>
    );
}