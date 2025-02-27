"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
// import axios, { AxiosResponse, AxiosError } from "axios";
import api from "@/api/auth"; // Assure-toi que le chemin est correct

interface Room {
    id: string;
    name: string;
}

const Rooms = () => {
    const [rooms, setRooms] = useState<Room[]>([]);
    const [newRoom, setNewRoom] = useState("");
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Assurez-vous que le token d'authentification est passé dans les headers
        const getAccessToken = () => localStorage.getItem("access_token");
        const accessToken = getAccessToken();

        if (accessToken) {
            api
                .get<Room[]>("http://localhost:8000/rooms", {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                })
                .then((response: AxiosResponse<Room[]>) => {
                    setRooms(response.data);  // Met à jour les rooms affichées
                    setIsLoading(false);
                })
                .catch((error: AxiosError) => {
                    console.error("Erreur lors de la récupération des rooms:", error);
                    setIsLoading(false);
                });
        }
    }, []);

    const createRoom = async () => {
        if (!newRoom.trim()) return;
        try {
            const accessToken = localStorage.getItem("access_token");
            const userResponse = await api.get("http://localhost:8000/api/me", {
                headers: { Authorization: `Bearer ${accessToken}` },
            });
            const username = userResponse.data.username;

            const roomData = {
                name: newRoom,
                created_by: username, // Bien que le backend utilise get_current_user, ce champ sera écrasé
            };
            const response: AxiosResponse<{ id: string }> = await api.post("http://localhost:8000/rooms", roomData, {
                headers: { Authorization: `Bearer ${accessToken}` },
            });
            const roomId = response.data.id;
            console.log("Room créée avec succès:", response.data);
            router.push(`/chat/${roomId}`);
            setRooms([...rooms, { id: roomId, name: newRoom }]);
            setNewRoom("");
        } catch (error: AxiosError) {
            console.error("Erreur lors de la création de la room:", error);
        }
    };

    return (
        <div className="p-4">
            <h1 className="text-xl font-bold">Salons de discussion</h1>
            <div className="mt-4">
                {isLoading ? (
                    <div className="text-center">Chargement des salons...</div> // Affiche un message ou un spinner pendant le chargement
                ) : (
                    rooms.map((room: Room, index: number) => (
                        <div
                            key={index}
                            className="p-2 border cursor-pointer"
                            onClick={() => router.push(`/chat/${room.id}`)} // Utilise room.id pour la navigation
                        >
                            {room.name} {/* Affiche room.name */}
                        </div>
                    ))
                )}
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