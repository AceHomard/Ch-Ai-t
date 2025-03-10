"use client";

import { useEffect, useState, useCallback } from "react";
import api from "@/api/auth"; // Ton instance Axios avec intercepteur
import { AxiosResponse } from "axios";

interface FriendRequest {
    id: string;
    username: string; // Now includes the sender’s username
}

interface Friend {
    id: string;
    username: string;
}

const FriendRequests = () => {
    const [accessToken, setAccessToken] = useState<string | null>(() =>
        typeof window !== "undefined" ? localStorage.getItem("access_token") : null
    ); const [requests, setRequests] = useState<FriendRequest[]>([]);
    const [friends, setFriends] = useState<Friend[]>([]);

    useEffect(() => {
        if (typeof window !== "undefined") {
            setAccessToken(localStorage.getItem("access_token"));
        }
    }, []);

    // Fonction pour récupérer les demandes d'amis
    const fetchRequests = useCallback(async () => {
        if (!accessToken) {
            alert("Vous devez être connecté pour voir les demandes d'amis");
            return;
        }

        try {
            const response: AxiosResponse<FriendRequest[]> = await api.get("/friends/pending", {
                headers: { Authorization: `Bearer ${accessToken}` },
            });
            setRequests(response.data);
        } catch (error: unknown) {
            alert("Erreur lors de la récupération des demandes d'amis");
            console.error(error);
        }
    }, [accessToken]); // 'accessToken' est une dépendance

    // Fonction pour récupérer les amis acceptés
    const fetchFriends = useCallback(async () => {
        if (!accessToken) {
            alert("Vous devez être connecté pour voir vos amis");
            return;
        }

        try {
            const response: AxiosResponse<Friend[]> = await api.get("/friends/friends", {
                headers: { Authorization: `Bearer ${accessToken}` },
            });
            setFriends(response.data);
        } catch (error: unknown) {
            alert("Erreur lors de la récupération des amis");
            console.error(error);
        }
    }, [accessToken]); // 'accessToken' est une dépendance

    // Fetch des demandes et amis lorsque le token est disponible
    useEffect(() => {
        if (accessToken) {
            fetchRequests();
            fetchFriends();
        }
    }, [accessToken, fetchRequests, fetchFriends]); // Dépendances mises à jour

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
        } catch (error: unknown) {
            alert("Erreur lors de la réponse à la demande d'amis");
            console.error(error);
        }
    };

    return (
        <div className="p-4">
            <h1 className="text-xl font-bold">Demandes d&apos;amis</h1>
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
