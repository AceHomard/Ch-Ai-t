"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/api/auth"; // Instance Axios avec intercepteur
import { AxiosResponse, AxiosError } from "axios";

interface Room {
    id: string;
    name: string;
}

const Rooms = () => {
    const [rooms, setRooms] = useState<Room[]>([]);
    const [newRoom, setNewRoom] = useState("");
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);
    const [accessToken, setAccessToken] = useState<string | null>(() =>
        typeof window !== "undefined" ? localStorage.getItem("access_token") : null
    );

    useEffect(() => {
        if (typeof window !== "undefined") {
          setAccessToken(localStorage.getItem("access_token"));
        }
      }, []);

    useEffect(() => {
        if (accessToken) {
            api
                .get<Room[]>("https://chait-production.up.railway.app/rooms", {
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
    }, [accessToken]);

    const createRoom = async () => {
        if (!newRoom.trim() || !accessToken) return;
        try {
            const userResponse: AxiosResponse<{ username: string }> = await api.get("https://chait-production.up.railway.app/api/me", {
                headers: { Authorization: `Bearer ${accessToken}` },
            });
            const username = userResponse.data.username;

            const roomData = {
                name: newRoom,
                created_by: username, // Ce champ sera écrasé par le backend via get_current_user
            };
            const response: AxiosResponse<{ id: string }> = await api.post("https://chait-production.up.railway.app/rooms", roomData, {
                headers: { Authorization: `Bearer ${accessToken}` },
            });
            const roomId = response.data.id;
            console.log("Room créée avec succès:", response.data);
            router.push(`/chat/${roomId}`);
            setRooms([...rooms, { id: roomId, name: newRoom }]);
            setNewRoom("");
        } catch (error: unknown) {
            if (axios.isAxiosError(error)) {
                console.error("Erreur lors de la création de la room:", error.response?.data);
            } else {
                console.error("Erreur inconnue lors de la création de la room:", error);
            }
        }
    };

    return (
        <div className="p-4">
            <h1 className="text-xl font-bold">Salons de discussion</h1>
            <div className="mt-4">
                {isLoading ? (
                    <div className="text-center">Chargement des salons...</div>
                ) : (
                    rooms.map((room: Room, index: number) => (
                        <div
                            key={index}
                            className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md cursor-pointer 
                     hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 w-64"
                            onClick={() => router.push(`/chat/${room.id}`)}
                        >
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                                {room.name}
                            </h3>
                        </div>
                    ))
                )}
            </div>
            <div className="mt-4 flex items-center">
                <input
                    className="p-2 border border-gray-300 rounded bg-gray-200 text-black"
                    value={newRoom}
                    onChange={(e) => setNewRoom(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && createRoom()}
                    placeholder="Nouveau salon"
                />
                <button className="ml-2 bg-green-500 text-white p-2" onClick={createRoom}>
                    Créer
                </button>
            </div>

        </div>
    );
};

export default Rooms;
