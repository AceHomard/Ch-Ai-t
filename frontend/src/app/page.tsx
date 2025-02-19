"use client";
import { useEffect, useState } from "react";

export default function Home() {
    const [message, setMessage] = useState("");

    useEffect(() => {
        fetch("http://localhost:8000/api/hello") // Vérifie le bon endpoint
            .then((res) => res.json())
            .then((data) => setMessage(data.message))
            .catch((err) => console.error("Erreur API:", err));
    }, []);

    return (
        <div>
            <h1>Bienvenue sur le Frontend</h1>
            <p>Réponse du backend : {message}</p>
            <p>!!YES!!!</p>
            <p>!!YES!!!</p>
            <p>!!YES!!!</p>
        </div>
    );
}
