import axios from "axios";
import { useState } from "react";

const UserSearch = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  const handleSearch = async () => {
    const response = await axios.get(`http://localhost:8000/friends/search?query=${query}`);
    setResults(response.data);
  };

  const sendFriendRequest = async (friendId: string) => {
  const token = localStorage.getItem("access_token"); // Assuming you store it in localStorage

  if (!token) {
    alert("Vous devez être connecté pour envoyer une demande d'amis");
    return;
  }

  try {
    await axios.post(
      "http://localhost:8000/friends/request",
      { friend_id: friendId },
      {
        headers: {
          Authorization: `Bearer ${token}`,  // Add the token here
        },
      }
    );
    alert("Demande d'amis envoyée");
  } catch (error) {
    alert("Erreur lors de l'envoi de la demande d'amis");
    console.error(error);
  }
};

  return (
    <div>
      <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} />
      <button onClick={handleSearch}>Rechercher</button>
      <ul>
        {results.map((user) => (
          <li key={user.id}>
            {user.username} <button onClick={() => sendFriendRequest(user.id)}>Ajouter</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default UserSearch;