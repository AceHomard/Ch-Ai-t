import axios from "axios";
import { useState } from "react";
import api from "@/api/auth"; // Assure-toi que le chemin est correct

const UserSearch = () => {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<{ id: string; username: string }[]>([]);

    const handleSearch = async () => {
        const response = await api.get(`http://localhost:8000/friends/search?query=${query}`);
        setResults(response.data);
    };

    const sendFriendRequest = async (friendId: string) => {
        const token = localStorage.getItem("access_token");

        if (!token) {
            alert("Vous devez être connecté pour envoyer une demande d'amis");
            return;
        }

        try {
            // Ensure friendId is correctly formatted, e.g., as a UUID string
            const response = await api.post(
                "http://localhost:8000/friends/request",
                { friend_id: friendId },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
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