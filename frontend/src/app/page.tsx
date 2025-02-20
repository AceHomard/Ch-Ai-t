"use client";
import { useState } from "react";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleLogin = async () => {
        const response = await fetch("http://localhost:8000/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        });

        if (response.ok) {
            const data = await response.json();
            localStorage.setItem("token", data.access_token); // Stockage du token
            alert("Connexion réussie !");
        } else {
            alert("Erreur d’authentification");
        }
    };


    return (
        <div>
            <h2>Connexion</h2>
        </div>
    );
}
