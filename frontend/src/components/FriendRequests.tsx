"use client";

import { useEffect, useState } from "react";
import api from "@/api/auth"; // Ton instance Axios avec intercepteur
import { AxiosResponse, AxiosError } from "axios";

interface FriendRequest {
    id: string;
    username: string; // Now includes the sender’s username
}

interface Friend {
    id: string;
    // Ajoute ici les autres champs que tu utilises, par exemple 'username', etc.
}

const FriendRequests = () => {
    // Stocke le token dans l'état
    const [accessToken, setAccessToken] = useState<string | null>(() => localStorage.getItem("access_token"));
    const [requests, setRequests] = useState<FriendRequest[]>([]);
    const [friends, setFriends] = useState<Friend[]>([]);

    // Mettre à jour le token au montage
    useEffect(() => {
        const token = localStorage.getItem("access_token");
        setAccessToken(token);
    }, []);

    // Fonction pour récupérer les demandes d'amis
    const fetchRequests = async () => {
        if (!accessToken) {
            alert("Vous devez être connecté pour voir les demandes d'amis");
            return;
        }

        try {
            const response: AxiosResponse<FriendRequest[]> = await api.get("/friends/pending", {
                headers: { Authorization: `Bearer ${accessToken}` },
            });
            setRequests(response.data);
        } catch (error: AxiosError) {
            alert("Erreur lors de la récupération des demandes d'amis");
            console.error(error);
        }
    };

    // Fonction pour récupérer les amis acceptés
    const fetchFriends = async () => {
        if (!accessToken) {
            alert("Vous devez être connecté pour voir vos amis");
            return;
        }

        try {
            const response: AxiosResponse<Friend[]> = await api.get("/friends/friends", {
                headers: { Authorization: `Bearer ${accessToken}` },
            });
            setFriends(response.data);
        } catch (error: AxiosError) {
            alert("Erreur lors de la récupération des amis");
            console.error(error);
        }
    };

    // Fetch des demandes et amis lorsque le token est disponible
    useEffect(() => {
        if (accessToken) {
            fetchRequests();
            fetchFriends();
        }
    }, [accessToken]);

    // Fonction pour répondre à une demande d'ami (accepter ou rejeter)
    const respondToRequest = async (friendshipId: string, status: string) => {
        if (!accessToken) {
            alert("Vous devez être connecté pour répondre aux demandes d'amis");
            return;
        }

        try {
            await api.post(
                "/friends/response",
                { friendship_id: friendshipId, status },
                {
                    headers: { Authorization: `Bearer ${accessToken}` },
                }
            );
            alert(`Demande ${status}`);
            // Rafraîchir les demandes et amis après la réponse
            await fetchRequests();
            await fetchFriends();
        } catch (error: AxiosError) {
            alert("Erreur lors de la réponse à la demande d'amis");
            console.error(error);
        }
    };

    return (
        <div className="p-4">
            <h1 className="text-xl font-bold">Demandes d'amis</h1>
            <ul>
                {requests.map((req) => (
                    <li key={req.id} className="flex items-center space-x-2">
                        <span className="truncate max-w-xs">{req.username}</span>
                        <button onClick={() => respondToRequest(req.id, "accepted")}>Accepter</button>
                        <button onClick={() => respondToRequest(req.id, "rejected")}>Refuser</button>
                    </li>
                ))}
            </ul>
            <h1 className="text-xl font-bold mt-4">Amis</h1>
            <ul>
                {friends.map((friend) => (
                    <li key={friend.id} className="truncate max-w-xs">
                        {friend.username}
                    </li>
                ))}
            </ul>
        </div>
    );

};

export default FriendRequests;
