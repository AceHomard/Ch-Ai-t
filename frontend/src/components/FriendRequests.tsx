import axios from "axios";
import { useEffect, useState } from "react";
import api from "@/api/auth"; // Assure-toi que le chemin est correct

const FriendRequests = () => {
  const [requests, setRequests] = useState([]);
  const [friends, setFriends] = useState([]);

  // Function to fetch pending friend requests
  const fetchRequests = async () => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      alert("Vous devez être connecté pour voir les demandes d'amis");
      return;
    }

    try {
      const response = await api.get("http://localhost:8000/friends/pending", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setRequests(response.data);
    } catch (error) {
      alert("Erreur lors de la récupération des demandes d'amis");
      console.error(error);
    }
  };

  // Function to fetch accepted friends
  const fetchFriends = async () => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      alert("Vous devez être connecté pour voir vos amis");
      return;
    }

    try {
      const response = await api.get("http://localhost:8000/friends/friends", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setFriends(response.data);
    } catch (error) {
      alert("Erreur lors de la récupération des amis");
      console.error(error);
    }
  };

  // Fetch both requests and accepted friends when the component mounts
  useEffect(() => {
    fetchRequests();
    fetchFriends();
  }, []);

  // Function to respond to a friend request (accept or reject)
  const respondToRequest = async (friendshipId: string, status: string) => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      alert("Vous devez être connecté pour répondre aux demandes d'amis");
      return;
    }

    try {
      await api.post(
        "http://localhost:8000/friends/response",
        { friendship_id: friendshipId, status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      alert(`Demande ${status}`);
      // Refetch both requests and friends after responding
      await fetchRequests();
      await fetchFriends();
    } catch (error) {
      alert("Erreur lors de la réponse à la demande d'amis");
      console.error(error);
    }
  };

  return (
    <div>
      <h2>Demandes d'amis en attente</h2>
      {requests.length > 0 ? (
        <ul>
          {requests.map((request) => (
            <li key={request.id}>
              {request.username}
              <button onClick={() => respondToRequest(request.id, "accepted")}>
                Accepter
              </button>
              <button onClick={() => respondToRequest(request.id, "rejected")}>
                Refuser
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p>Aucune demande d'amis en attente.</p>
      )}

      <h2>Amis</h2>
      {friends.length > 0 ? (
        <ul>
          {friends.map((friend) => (
            <li key={friend.id}>{friend.username}</li>
          ))}
        </ul>
      ) : (
        <p>Vous n'avez pas encore d'amis.</p>
      )}
    </div>
  );
};

export default FriendRequests;
