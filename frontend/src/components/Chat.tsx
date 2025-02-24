import { useEffect, useState } from "react";
import { connectWebSocket } from "../socket";

const Chat = ({ roomId }: { roomId: string }) => {
  const [messages, setMessages] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [socket, setSocket] = useState<WebSocket | null>(null);

  useEffect(() => {
    const ws = connectWebSocket(roomId, (msg) => {
      setMessages((prev) => [...prev, msg]);
    });
    setSocket(ws);
    return () => ws.close();
  }, [roomId]);

  const sendMessage = () => {
    if (socket && input.trim()) {
      socket.send(input);
      setInput("");
    }
  };

  return (
    <div>
      <div>
        {messages.map((msg, index) => (
          <p key={index}>{msg}</p>
        ))}
      </div>
      <input value={input} onChange={(e) => setInput(e.target.value)} />
      <button onClick={sendMessage}>Envoyer</button>
    </div>
  );
};

export default Chat;
