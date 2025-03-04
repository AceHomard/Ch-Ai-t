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

  return <>{children}</>;
}
