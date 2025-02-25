import axios from "axios";
import { useEffect, useState } from "react";

const FriendRequests = () => {
  const [requests, setRequests] = useState([]);

  // Déplacez la fonction ici
  const fetchRequests = async () => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      alert("Vous devez être connecté pour voir les demandes d'amis");
      return;
    }

    try {
      const response = await axios.get("http://localhost:8000/friends/pending", {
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

  // Utilisation dans useEffect
  useEffect(() => {
    fetchRequests();
  }, []);

  // Répondre à une demande d'amis
  const respondToRequest = async (friendshipId: string, status: string) => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      alert("Vous devez être connecté pour répondre aux demandes d'amis");
      return;
    }

    try {
      await axios.post(
        "http://localhost:8000/friends/response",
        { friendship_id: friendshipId, status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      alert(`Demande ${status}`);
      // On refait un fetch après avoir répondu
      await fetchRequests();
    } catch (error) {
      alert("Erreur lors de la réponse à la demande d'amis");
      console.error(error);
    }
  };

  return (
    <div>
      <h2>Demandes d'amis en attente</h2>
      <ul>
        {requests.map((request) => (
          <li key={request.id}>
            {request.username}
            <button onClick={() => respondToRequest(request.id, "accepted")}>Accepter</button>
            <button onClick={() => respondToRequest(request.id, "rejected")}>Refuser</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default FriendRequests;
