"use client"; // Assure que ce code s'exécute côté client
import { useParams } from "next/navigation";
import { useState, useEffect } from 'react';

export default function ChatRoom() {
    const params = useParams(); // Récupère les paramètres dynamiques de l'URL
    const roomId = params?.roomId; // Vérifie que roomId existe

    const [socket, setSocket] = useState<WebSocket | null>(null);
    const [messages, setMessages] = useState<{ user: string; text: string }[]>([]);
    const [message, setMessage] = useState("");
    const [username, setUsername] = useState<string | null>(null); // State pour stocker l'username

    // Récupérer l'username après la connexion
    useEffect(() => {
        const getAccessToken = () => {
            return localStorage.getItem('access_token'); // Récupère le token depuis le localStorage
        };

        const accessToken = getAccessToken();
        if (accessToken) {
            fetch("http://localhost:8000/api/me", {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${accessToken}`,
                },
            })
                .then(response => response.json())
                .then(data => {
                    console.log("Utilisateur connecté :", data.username);
                    setUsername(data.username); // Met à jour l'état avec l'username récupéré
                })
                .catch(error => {
                    console.error("Erreur lors de la récupération des informations utilisateur :", error);
                });
        } else {
            console.error("Token non trouvé");
        }
    }, []); // Exécuté une seule fois après le rendu initial

    // Connexion WebSocket
    useEffect(() => {
        if (roomId) {
            const ws = new WebSocket(`ws://localhost:8000/ws/${roomId}`);

            ws.onopen = () => console.log("WebSocket connecté !");
            ws.onmessage = (event) => {
                const receivedMessage = JSON.parse(event.data);
                console.log("Message reçu :", receivedMessage);
                setMessages((prev) => [...prev, receivedMessage]);
            };

            ws.onclose = () => console.log("WebSocket fermé.");

            setSocket(ws);

            return () => {
                ws.close();
            };
        }
    }, [roomId]); // Dépend uniquement de roomId

    const sendMessage = () => {
        if (socket && message.trim() !== "" && username) {
            const msgData = { user: username, text: message }; // Utilise l'username récupéré
            socket.send(JSON.stringify(msgData));

            // Ajoute le message localement pour qu'il apparaisse immédiatement dans l'UI
            setMessages((prev) => [...prev, msgData]);

            setMessage(""); // Réinitialise le message après envoi
        }
    };


    if (!roomId) return <p>Chargement...</p>; // Affiche "Chargement..." si roomId est introuvable
    if (!username) return <p>Chargement de l'username...</p>; // Affiche "Chargement de l'username..." si l'username est introuvable

    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4">
            <h1 className="text-2xl font-bold mb-4">Salon : {roomId}</h1>
            <div className="border p-4 w-full max-w-md h-64 overflow-y-auto flex flex-col space-y-2">
                {messages.map((msg, index) => {
                    return (
                        <div
                            key={index}
                            className={`flex p-2 my-1 max-w-[75%] rounded-md ${msg.user === username
                                    ? "self-end bg-blue-500 text-white ml-auto"
                                    : "self-start bg-gray-200 text-black"
                                }`}
                        >
                            <strong>{msg.user}</strong>: {msg.text}
                        </div>
                    );
                })}
            </div>
            <input
                type="text"
                className="w-full max-w-md p-2 border mt-4 bg-gray-200 text-black"
                placeholder="Écrivez un message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
            />
            <button className="mt-2 p-2 bg-blue-500 text-white" onClick={sendMessage}>
                Envoyer
            </button>
        </div>
    );
}