"use client";

import { useEffect, useState } from "react";
import api from "@/api/auth";
import { AxiosResponse, AxiosError } from "axios";

interface Friend {
  id: string;
  username: string;
}

interface InviteFriendsProps {
  roomId: string;
  allowedUsers: string[];
  updateAllowedUsers: (newAllowed: string[]) => void;
}

const InviteFriends = ({ roomId, allowedUsers, updateAllowedUsers }: InviteFriendsProps) => {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [accessToken, setAccessToken] = useState<string | null>(() =>
    typeof window !== "undefined" ? localStorage.getItem("access_token") : null
  );

  useEffect(() => {
    // Mettre à jour le token au montage
    if (typeof window !== "undefined") {
      setAccessToken(localStorage.getItem("access_token"));
    }
  }, []);

  useEffect(() => {
    const fetchFriends = async () => {
      if (!accessToken) return;
      try {
        const response: AxiosResponse<Friend[]> = await api.get("/friends/friends", {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        setFriends(response.data);
      } catch (error: AxiosError) {
        console.error("Erreur lors de la récupération des amis", error);
      }
    };
    fetchFriends();
  }, [accessToken]);

  const inviteFriend = async (friendId: string) => {
    if (!accessToken) {
      alert("Vous devez être connecté pour inviter des amis");
      return;
    }
    try {
      const response: AxiosResponse = await api.post(
        `/rooms/${roomId}/invite`,
        { friend_id: friendId },
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      // On suppose que l'endpoint renvoie la room mise à jour avec allowed_users mis à jour
      const updatedAllowed: string[] = response.data.allowed_users;
      updateAllowedUsers(updatedAllowed);
      alert("Invitation envoyée avec succès !");
    } catch (error: AxiosError) {
      console.error("Erreur lors de l'invitation", error);
      alert("Erreur lors de l'invitation");
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-lg font-bold">Inviter des amis</h2>
      <ul>
        {friends.map((friend) => (
          <li key={friend.id} className="flex items-center justify-between">
            <span>{friend.username}</span>
            {!allowedUsers.includes(friend.id) && (
              <button
                className="bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600"
                onClick={() => inviteFriend(friend.id)}
              >
                Inviter
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default InviteFriends;
