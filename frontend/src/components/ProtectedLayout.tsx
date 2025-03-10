"use client";

import { useContext } from "react";
import { AuthContext } from "@/context/AuthContext";

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const authContext = useContext(AuthContext);

  // Si l'utilisateur n'est pas authentifié, on peut retourner simplement le contenu (ou rediriger)
  if (!authContext?.isAuthenticated) {
    return <>{children}</>;
  }

  return <>{children}</>;
}
