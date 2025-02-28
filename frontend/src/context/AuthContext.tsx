"use client";

import { createContext, useState, useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";

interface AuthContextType {
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  accessToken: string | null;
  setAccessToken: (token: string | null) => void;
  login: (token: string) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const router = useRouter();
  const [accessToken, setAccessToken] = useState<string | null>(() =>
    typeof window !== "undefined" ? localStorage.getItem("access_token") : null
  );
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(!!accessToken);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("access_token");
      setAccessToken(token);
      setIsAuthenticated(!!token);
      setIsAuthLoading(false);
    }
  }, []);

  const login = (token: string) => {
    localStorage.setItem("access_token", token);
    setAccessToken(token);
    setIsAuthenticated(true);
    setIsAuthLoading(false);
    router.push("/");
  };

  const logout = () => {
    localStorage.removeItem("access_token");
    setAccessToken(null);
    setIsAuthenticated(false);
    setIsAuthLoading(false);
    router.push("/login");
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isAuthLoading,
        accessToken,
        setAccessToken,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
