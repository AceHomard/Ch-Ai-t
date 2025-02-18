import { useState, useEffect } from "react";

export default function Chat() {
    const [messages, setMessages] = useState<string[]>([]);
    const [newMessage, setNewMessage] = useState<string>("");
    const [socket, setSocket] = useState<WebSocket | null>(null);

    useEffect(() => {
        // Connexion WebSocket au backend FastAPI
        const ws = new WebSocket("ws://localhost:8000/ws");
        
        // Recevoir des messages du serveur
        ws.onmessage = (event) => {
            setMessages((prevMessages) => [...prevMessages, event.data]);
        };
        
        setSocket(ws);

        return () => {
            ws.close(); // Fermer la connexion lors du démontage du composant
        };
    }, []);

    const sendMessage = () => {
        if (socket && newMessage) {
            socket.send(newMessage);
            setNewMessage("");  // Réinitialiser le champ de texte
        }
    };

    return (
        <div>
            <div>
                {messages.map((msg, idx) => (
                    <p key={idx}>{msg}</p>
                ))}
            </div>
            <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
            />
            <button onClick={sendMessage}>Envoyer</button>
        </div>
    );
}
