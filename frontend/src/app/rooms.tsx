"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

const Rooms = () => {
    const [rooms, setRooms] = useState<string[]>([]);
    const [newRoom, setNewRoom] = useState("");
    const router = useRouter();

    useEffect(() => {
        axios
            .get("http://localhost:8000/rooms")
            .then((response) => {
                // Stocke un objet avec l'ID et le nom de chaque room
                setRooms(response.data.map((room: any) => ({ id: room.id, name: room.name })));
            })
            .catch((error) => {
                console.error("Erreur lors de la récupération des rooms:", error);
            });
    }, []);

    const createRoom = async () => {
        if (!newRoom.trim()) return;
        try {
            const accessToken = localStorage.getItem("access_token");
            const userResponse = await axios.get("http://localhost:8000/api/me", {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            const username = userResponse.data.username;

            const roomData = {
                name: newRoom,
                created_by: username, // Utilisateur actuel
            };
            const response = await axios.post("http://localhost:8000/rooms", roomData);
            const roomId = response.data.id;  // ID de la room récupéré depuis la réponse
            // Redirige vers la room avec l'ID (et non son nom)
            router.push(`/chat/${roomId}`);  // Utilisation de roomId (UUID) dans l'URL

            setRooms([...rooms, newRoom]);
            setNewRoom("");
        } catch (error) {
            console.error("Erreur lors de la création de la room:", error);
        }
    };


    return (
        <div className="p-4">
            <h1 className="text-xl font-bold">Salons de discussion</h1>
            <div className="mt-4">
                {rooms.map((room, index) => (
                    <div
                        key={index}
                        className="p-2 border cursor-pointer"
                        onClick={() => router.push(`/chat/${room.id}`)} // Utilise room.id pour la navigation
                    >
                        {room.name} {/* Affiche room.name */}
                    </div>
                ))}
            </div>
            <div className="mt-4">
                <input
                    className="p-2 border border-gray-300 rounded bg-gray-200 text-black"
                    value={newRoom}
                    onChange={(e) => setNewRoom(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && createRoom()} // Créer une room avec la touche Entrée
                />
                <button className="ml-2 bg-green-500 text-white p-2" onClick={createRoom}>
                    Créer
                </button>
            </div>
        </div>
    );
};

export default Rooms;