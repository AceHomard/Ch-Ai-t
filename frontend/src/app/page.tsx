"use client";

import { useContext, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/context/AuthContext";

export default function HomePage() {
  const authContext = useContext(AuthContext);
  const router = useRouter();

  useEffect(() => {
    if (!authContext?.isAuthenticated) {
      router.push("/login"); // Redirige vers login si pas authentifié
    }
  }, [authContext?.isAuthenticated, router]);

  if (!authContext?.isAuthenticated) {
    return <p>Redirection en cours...</p>; // Évite un flash de contenu non protégé
  }

  return <h1>Bienvenue sur la page principale ! 🎉</h1> ;
  
}

