import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import axios from "axios";

const Rooms = () => {
  const [rooms, setRooms] = useState<string[]>([]);
  const [newRoom, setNewRoom] = useState("");
  const router = useRouter();

  useEffect(() => {
    axios.get("http://localhost:8000/rooms").then((response) => {
      setRooms(response.data.map((room: any) => room.name));
    });
  }, []);

  const createRoom = async () => {
    if (!newRoom.trim()) return;
    await axios.post("http://localhost:8000/rooms", { name: newRoom });
    setRooms([...rooms, newRoom]);
    setNewRoom("");
  };

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold">Salons de discussion</h1>
      <div className="mt-4">
        {rooms.map((room, index) => (
          <div
            key={index}
            className="p-2 border cursor-pointer"
            onClick={() => router.push(`/chat/${room}`)}
          >
            {room}
          </div>
        ))}
      </div>
      <div className="mt-4">
        <input
          className="border p-2"
          value={newRoom}
          onChange={(e) => setNewRoom(e.target.value)}
        />
        <button className="ml-2 bg-green-500 text-white p-2" onClick={createRoom}>
          Créer
        </button>
      </div>
    </div>
  );
};

export default Rooms;
