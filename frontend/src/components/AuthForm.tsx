"use client";

import { useState, useContext } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/context/AuthContext";

interface AuthFormProps {
    mode: "login" | "register";
}

const AuthForm: React.FC<AuthFormProps> = ({ mode }) => {
    console.log("AuthForm mounted"); // Vérifie si le composant est bien chargé
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const router = useRouter();
    const authContext = useContext(AuthContext);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(""); // Réinitialisation des erreurs
        try {
            const url = mode === "login" ? "http://localhost:8000/api/login" : "http://localhost:8000/api/register";
            const response = await axios.post(url, { email, password });
            authContext?.login(response.data.token); // Mise à jour du contexte avec le token
            router.push("/"); // Redirection vers la page d'accueil ou le dashboard
        } catch (error) {
            if (axios.isAxiosError(error) && error.response) {
                setError(error.response.data.message || "Échec de l'authentification. Vérifiez vos informations.");
            } else {
                setError("Échec de l'authentification. Vérifiez vos informations.");
            }
            console.error("Erreur d'authentification:", error);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4">
            <h2 className="mb-4 text-2xl font-bold">
                {mode === "login" ? "Connexion" : "Inscription"}
            </h2>
            {error && <p className="text-red-500">{error}</p>}
            <form onSubmit={(e) => { console.log("Form onSubmit triggered"); handleSubmit(e); }} className="w-full max-w-sm space-y-4">
                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded"
                    required
                />
                <input
                    type="password"
                    placeholder="Mot de passe"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded"
                    required
                />
                <button
                    type="submit"
                    onClick={() => console.log("Bouton cliqué")}
                    className="w-full p-2 font-semibold text-white bg-blue-500 rounded hover:bg-blue-600"
                >
                    {mode === "login" ? "Se connecter" : "S'inscrire"}
                </button>
            </form>
            <Link
                href={mode === "login" ? "/register" : "/login"}
                className="mt-4 text-blue-500 hover:underline"
            >
                {mode === "login" ? "Pas de compte ? Inscrivez-vous !" : "Déjà inscrit ? Connectez-vous !"}
            </Link>
        </div>
    );
};

export default AuthForm;