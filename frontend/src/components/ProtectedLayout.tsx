"use client";

import { useContext } from "react";
import { AuthContext } from "@/context/AuthContext";

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const authContext = useContext(AuthContext);

  if (!authContext?.isAuthenticated) {
    return <>{children}</>;
  }

  return <>{children}</>;
}
