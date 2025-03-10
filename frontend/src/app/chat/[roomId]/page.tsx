"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, useRef, useContext } from "react";
import Rooms from "../../rooms";
import FriendsPage from "../../friends/page";
import api, { refreshToken } from "@/api/auth";
import { AuthContext } from "@/context/AuthContext";
import InviteFriends from "@/components/InviteFriends";

interface Message {
    user: string;
    text: string;
}

interface RoomResponse {
    name: string;
    allowed_users: string[]; // Liste des IDs autorisés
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
    const [allowedUsers, setAllowedUsers] = useState<string[]>([]);

    // Récupérer username via /api/me avec le token du contexte
    useEffect(() => {
        if (authContext?.accessToken) {
            api.get("https://chait-production.up.railway.app/api/me", {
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
            api.get(`https://chait-production.up.railway.app/rooms/${roomId}/check-access`, {
                headers: { Authorization: `Bearer ${authContext.accessToken}` }
            })
                .then(() => {
                    api.get<RoomResponse>(`https://chait-production.up.railway.app/rooms/${roomId}`)
                        .then(res => {
                            setRoomName(res.data.name);
                            setAllowedUsers(res.data.allowed_users); // Stocke la liste des utilisateurs autorisés
                            setIsLoading(false);
                        })
                        .catch(err => {
                            console.error("Erreur récupération room:", err);
                            setIsLoading(false);
                        });

                    api.get<MessageResponse[]>(`https://chait-production.up.railway.app/rooms/${roomId}/messages`, { params: { limit: 10 } })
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
    }, [roomId, authContext?.accessToken, router]);  // Ajout de 'router' dans les dépendances

    // Setup WebSocket dès que roomId, username et token sont définis
    useEffect(() => {
        const setupWebSocket = async () => {
            if (!roomId || !username) return;
            if (typeof window !== "undefined") {
                let token = localStorage.getItem("access_token");

                // Rafraîchir si nécessaire
                if (!token) {
                    try {
                        token = await refreshToken();
                        authContext?.setAccessToken(token);
                    } catch {
                        router.push("/login");
                        return;
                    }
                }

                const ws = new WebSocket(`wss://chait-production.up.railway.app/ws/${roomId}?token=${encodeURIComponent(token!)}`);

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
            }
        };

        setupWebSocket();
    }, [roomId, username, authContext, router]);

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
        <div className="flex h-screen bg-gray-100 dark:bg-gray-900 text-black dark:text-white">
            {/* Colonne des salons */}
            <aside className="bg-white dark:bg-gray-800 p-4 shadow-lg">
                <Rooms />
            </aside>

            {/* Zone principale du chat */}
            <main className="flex flex-col flex-grow p-6 space-y-4">
                {/* Barre du haut avec username et logout */}
                <div className="flex items-center">
                    <button
                        onClick={authContext?.logout}
                        className="bg-red-600 text-white px-4 py-2 rounded-lg shadow-md hover:bg-red-700 ml-auto"
                    >
                        Logout
                    </button>
                </div>

                <h1 className="text-3xl font-semibold text-center mb-4">{roomName}</h1>
                <div className="flex flex-col flex-grow overflow-y-auto bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
                    {messages.map((msg: Message, index: number) => (
                        <div
                            key={index}
                            className={`p-3 my-2 rounded-xl max-w-[75%] ${msg.user === username ? "ml-auto bg-blue-500 text-white" : "mr-auto bg-gray-300 dark:bg-gray-700 text-black dark:text-white"
                                }`}
                        >
                            <strong className="block text-sm opacity-70">{msg.user}</strong>
                            <p>{msg.text}</p>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>

                {/* Barre de saisie */}
                <div className="flex items-center space-x-2">
                    <input
                        type="text"
                        value={message}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setMessage(e.target.value)}
                        onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => e.key === "Enter" && sendMessage()}
                        placeholder="Écrivez un message..."
                        className="flex-grow p-3 rounded-lg bg-gray-200 dark:bg-gray-700 text-black dark:text-white outline-none"
                    />
                    <button
                        onClick={sendMessage}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow-md hover:bg-blue-700"
                    >
                        Envoyer
                    </button>
                </div>

                {/* Invitation d'amis */}
                <InviteFriends roomId={roomId} allowedUsers={allowedUsers} updateAllowedUsers={setAllowedUsers} />
            </main>

            {/* Colonne des amis */}
            <aside className="bg-white dark:bg-gray-800 p-4 shadow-lg">
                <FriendsPage />
            </aside>
        </div>
    );
}
