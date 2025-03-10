"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import api from "@/api/auth";

const UserSearch = () => {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<{ id: string; username: string }[]>([]);
    const [accessToken, setAccessToken] = useState<string | null>(null);

    useEffect(() => {
        if (typeof window !== "undefined") {
            const token = localStorage.getItem("access_token");
            setAccessToken(token);
        }
    }, []);

    const handleSearch = async () => {
        const response = await api.get(`https://chait-production.up.railway.app/friends/search?query=${query}`);
        setResults(response.data);
    };

    const sendFriendRequest = async (friendId: string) => {
        if (!accessToken) {
            alert("Vous devez être connecté pour envoyer une demande d'amis");
            return;
        }

        try {
            // Ensure friendId is correctly formatted, e.g., as a UUID string
            await api.post(
                "https://chait-production.up.railway.app/friends/request",
                { friend_id: friendId },
                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                }
            );
            alert("Demande d'amis envoyée");
        } catch (error) {
            // Handle the error more specifically if possible
            if (axios.isAxiosError(error) && error.response && error.response.data) {
                alert(`Erreur: ${error.response.data.detail || "Demande d'amis déjà envoyée"}`);
            } else {
                alert("Erreur lors de l'envoi de la demande d'amis");
            }
        }
    };


    return (
        <div>
            <input
                type="text"
                value={query}
                className="p-2 border border-gray-300 rounded bg-gray-200 text-black"
                onChange={(e) => setQuery(e.target.value)}
            />
            <button onClick={handleSearch}>Rechercher</button>
            <ul>
                {results.map((user) => (
                    <li key={user.id} className="flex items-center space-x-2">
                        {/* Ici on fixe une largeur maximale pour que truncate fonctionne */}
                        <span className="truncate max-w-xs">{user.username}</span>
                        <button onClick={() => sendFriendRequest(user.id)}>Ajouter</button>
                    </li>
                ))}
            </ul>
        </div>
    );

};

export default UserSearch;