"use client";

import { useContext, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/context/AuthContext";
import ProtectedLayout from "@/components/ProtectedLayout";
import Rooms from "@/app/rooms/page"; // Assurez-vous que Rooms est bien un composant réutilisable
import FriendsPage from "@/app/friends/page";

export default function HomePage() {
    const authContext = useContext(AuthContext);
    const router = useRouter();

    useEffect(() => {
        if (!authContext?.isAuthLoading && !authContext?.isAuthenticated) {
            router.push("/login"); // Redirige vers la page de login si non connecté
        }
    }, [authContext?.isAuthLoading, authContext?.isAuthenticated, router]);

    if (authContext?.isAuthLoading) {
        return <p className="text-center mt-10">Chargement en cours...</p>;
    }

    if (!authContext?.isAuthenticated) {
        return <p className="text-center mt-10">Redirection...</p>;
    }

    return (
        <ProtectedLayout>
            <div className="flex h-screen bg-gray-100 dark:bg-gray-900 text-black dark:text-white">
                {/* Colonne gauche - Liste des salons */}
                <aside className="bg-white dark:bg-gray-800 p-4 shadow-lg">
                    <Rooms />
                </aside>

                {/* Contenu principal */}
                <main className="flex flex-col flex-grow p-6 space-y-4">
                    <div className="flex items-center">
                        <button
                            onClick={authContext?.logout}
                            className="bg-red-600 text-white px-4 py-2 rounded-lg shadow-md hover:bg-red-700 ml-auto"
                        >
                            Logout
                        </button>
                    </div>

                    <div className="flex flex-col flex-grow overflow-y-auto bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
                        <h1 className="text-3xl font-bold text-center">Bienvenue 👋</h1>
                        <p className="text-gray-600 dark:text-gray-300 mt-2 text-center">
                            Sélectionnez un salon à gauche pour commencer à discuter.
                        </p>
                    </div>
                </main>

                {/* Colonne droite - Amis et recherche */}
                <aside className="bg-white dark:bg-gray-800 p-4 shadow-lg">
                    <FriendsPage />
                </aside>
            </div>
        </ProtectedLayout>
    );
}
