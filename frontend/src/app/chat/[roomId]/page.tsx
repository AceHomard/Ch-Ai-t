"use client";

import { useParams } from "next/navigation";
import { useState, useEffect } from "react";

export default function ChatRoom() {
  const params = useParams();
  const roomId = params?.roomId;

  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [messages, setMessages] = useState<{ user: string; text: string }[]>([]);
  const [message, setMessage] = useState("");
  const [username, setUsername] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const getAccessToken = () => {
      return localStorage.getItem("access_token");
    };

    const accessToken = getAccessToken();
    if (accessToken) {
      fetch("http://localhost:8000/api/me", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      })
        .then((response) => response.json())
        .then((data) => {
          setUsername(data.username);
          setUserId(data.user_id);
          setIsLoading(false);
        })
        .catch((error) => {
          console.error("Erreur lors de la récupération des informations utilisateur :", error);
          setIsLoading(false);
        });
    } else {
      console.error("Token non trouvé");
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (roomId && username) {
      const ws = new WebSocket(`ws://localhost:8000/ws/${roomId}`);

      ws.onopen = () => console.log("WebSocket connecté !");
      ws.onmessage = (event) => {
        const receivedMessage = JSON.parse(event.data);
        console.log("Message reçu :", receivedMessage);
        
        if (receivedMessage.username !== username) {
            setMessages((prev) => [
              ...prev,
              { user: receivedMessage.username, text: receivedMessage.text }
            ]);
          }
          
      };

      ws.onclose = () => console.log("WebSocket fermé.");

      setSocket(ws);

      return () => {
        ws.close();
      };
    }
  }, [roomId, username]);

  const sendMessage = () => {
    if (socket && message.trim() !== "" && username && userId) {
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
  
      setMessage(""); // Réinitialisation du champ de texte
    }
  };
  


  if (!roomId || isLoading) return <p>Chargement...</p>;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <h1 className="text-2xl font-bold mb-4">Salon : {roomId}</h1>
      <div className="border p-4 w-full max-w-md h-64 overflow-y-auto flex flex-col space-y-2">
        {messages.map((msg, index) => {
          return (
            <div
              key={index}
              className={`flex p-2 my-1 max-w-[75%] rounded-md ${
                msg.user === username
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
        onKeyDown={(e) => e.key === "Enter" && sendMessage()}
      />
      <button className="mt-2 p-2 bg-blue-500 text-white" onClick={sendMessage}>
        Envoyer
      </button>
    </div>
  );
}
