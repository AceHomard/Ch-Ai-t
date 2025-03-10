export const connectWebSocket = (roomId: string, onMessage: (msg: string) => void) => {
    const socket = new WebSocket(`wss://chait-production.up.railway.app/ws/${roomId}`);

    socket.onopen = () => {};
    socket.onmessage = (event) => onMessage(event.data);
    socket.onclose = () => {};
    socket.onerror = (error) => console.error("Erreur WebSocket :", error);
  
    return socket;
  };
  