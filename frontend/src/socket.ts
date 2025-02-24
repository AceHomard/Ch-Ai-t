export const connectWebSocket = (roomId: string, onMessage: (msg: string) => void) => {
    const socket = new WebSocket(`ws://localhost:8000/ws/${roomId}`);
  
    socket.onopen = () => console.log("WebSocket connecté !");
    socket.onmessage = (event) => onMessage(event.data);
    socket.onclose = () => console.log("WebSocket déconnecté.");
    socket.onerror = (error) => console.error("Erreur WebSocket :", error);
  
    return socket;
  };
  