"use client";

import { useContext, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/context/AuthContext";
import ProtectedLayout from "@/components/ProtectedLayout";

export default function HomePage() {
    const authContext = useContext(AuthContext);
    const router = useRouter();

    useEffect(() => {
        if (!authContext?.isAuthLoading && !authContext?.isAuthenticated) {
            router.push("/login"); // Redirige vers la page de login si non connecté
        }
    }, [authContext?.isAuthLoading, authContext?.isAuthenticated, router]);

    if (authContext?.isAuthLoading) {
        return <p>Chargement en cours...</p>;
    }

    if (!authContext?.isAuthenticated) {
        return <p>Redirection...</p>;
    }

    return (
        <ProtectedLayout>
            <h1>Bienvenue sur la page principale ! 🎉</h1>
            {/* Le contenu principal du homepage, par exemple un chat, etc. */}
        </ProtectedLayout>
    );
}
