"use client";

import { createContext, useState, useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

interface AuthContextType {
    isAuthenticated: boolean;
    isAuthLoading: boolean;
    setIsAuthenticated: (value: boolean) => void; // Ajout de setIsAuthenticated
    login: (token: string) => void;
    logout: () => void;
}


export const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isAuthLoading, setIsAuthLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const token = localStorage.getItem("access_token");
        if (token) {
            setIsAuthenticated(true);
        }
        setIsAuthLoading(false);
    }, []);

    const login = (token: string) => {
        localStorage.setItem("access_token", token);
        setIsAuthenticated(true);
        setIsAuthLoading(false);
        router.push("/"); // Redirige vers la page principale après login
    };

    const logout = () => {
        localStorage.removeItem("access_token");
        setIsAuthenticated(false);
        setIsAuthLoading(false);
        router.push("/login"); // Redirige vers login après déconnexion
    };

    return (
        <AuthContext.Provider value={{ isAuthenticated, isAuthLoading, login, logout, setIsAuthenticated }}>
            {children}
        </AuthContext.Provider>
    );
};
