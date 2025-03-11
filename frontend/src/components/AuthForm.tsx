"use client";

import { useState, useContext } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/context/AuthContext";
import { login, signup } from "@/api/auth";

interface AuthFormProps {
    mode: "login" | "register";
}

const AuthForm: React.FC<AuthFormProps> = ({ mode }) => {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const router = useRouter();
    const authContext = useContext(AuthContext);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        try {
            let response;
            if (mode === "login") {
                response = await login(username, password);
                authContext?.login(response.access_token);
                router.push("/");
            } else {
                await signup(username, password);
                setError("");
                router.push("/login");
            }
        } catch {
            setError("Échec de l'authentification. Vérifiez vos informations.");
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-gray-100 dark:bg-gray-900 text-black dark:text-white">      <h2 className="mb-4 text-2xl font-bold">
            {mode === "login" ? "Connexion" : "Inscription"}
        </h2>
            {error && <p className="text-red-500">{error}</p>}
            <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
                <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full p-2 border border-gray-300  bg-gray-200 text-black"
                    required
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded bg-gray-200 text-black"
                    required
                />
                <button
                    type="submit"
                    className="w-full p-2 font-semibold text-white bg-blue-500 rounded hover:bg-blue-600"
                >
                    {mode === "login" ? "Log in" : "Sign up"}
                </button>
            </form>
            <Link
                href={mode === "login" ? "/register" : "/login"}
                className="mt-4 text-blue-500 hover:underline"
            >
                {mode === "login" ? "Don't have an account? Sign up!" : "Already registered? Log in!"}
            </Link>
        </div>
    );
};

export default AuthForm;
