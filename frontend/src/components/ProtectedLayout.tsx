"use client";

import { useContext } from "react";
import { AuthContext } from "@/context/AuthContext";
import Rooms from "@/app/rooms"; // Ajuste le chemin si nécessaire
import FriendsPage from "@/app/friends/page"; // Ajuste le chemin si nécessaire

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const authContext = useContext(AuthContext);

  // Si l'utilisateur n'est pas authentifié, on peut retourner simplement le contenu (ou rediriger)
  if (!authContext?.isAuthenticated) {
    return <>{children}</>;
  }

  return (
    <div className="flex flex-col h-screen">
      <div className="flex flex-grow">
        {/* Colonne de gauche : Rooms */}
        <aside className="w-1/4 bg-gray-200 p-4 overflow-y-auto">
          <h2 className="text-lg font-semibold">Salons</h2>
          <Rooms />
        </aside>

        {/* Contenu principal */}
        <main className="flex-1 bg-white p-4">{children}</main>

        {/* Colonne de droite : Friends & Search */}
        <aside className="w-1/4 bg-gray-200 p-4 overflow-y-auto">
          <h2 className="text-lg font-semibold">Amis & Recherche</h2>
          <FriendsPage />
        </aside>
      </div>
    </div>
  );
}
