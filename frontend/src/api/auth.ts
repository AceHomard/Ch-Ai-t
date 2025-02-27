import axios, { AxiosError, AxiosResponse } from "axios";

const API_BASE_URL = "http://localhost:8000/api"; // À mettre dans un fichier .env en prod

// Création d'une instance Axios avec configuration par défaut
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Important pour envoyer les cookies !
  headers: { "Content-Type": "application/json" },
});

// Fonction pour s'inscrire
export const signup = async (username: string, password: string) => {
  try {
    const response: AxiosResponse = await api.post("/signup", { username, password });
    return response.data;
  } catch (error) {
    console.error("Erreur lors de l'inscription :", error);
    throw error;
  }
};

// Fonction pour se connecter
export const login = async (username: string, password: string) => {
  try {
    const response: AxiosResponse<{ access_token: string }> = await api.post("/login", { username, password });
    // Stocker l'access_token dans le localStorage
    localStorage.setItem("access_token", response.data.access_token);
    return response.data;
  } catch (error) {
    console.error("Erreur lors de la connexion :", error);
    throw error;
  }
};

// Fonction pour rafraîchir le token
export const refreshToken = async (): Promise<string> => {
  try {
    const response: AxiosResponse<{ access_token: string }> = await api.post("/refresh");
    localStorage.setItem("access_token", response.data.access_token);
    setAccessToken(response.data.access_token);  // 🔥 Met à jour l'état
    return response.data.access_token;
  } catch (error) {
    console.error("Erreur lors du refresh :", error);
    throw error;
  }
};

// Fonction pour récupérer des données protégées (ex: user profile)
export const getProtectedData = async (token: string) => {
  try {
    const response: AxiosResponse = await api.get("/protected-route", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  } catch (error) {
    console.error("Erreur lors de la récupération des données :", error);
    throw error;
  }
};

// Ajout d'un intercepteur pour gérer l'expiration du token
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      try {
        const newToken = await refreshToken();
        error.config.headers = { ...error.config.headers, Authorization: `Bearer ${newToken}` };
        return api.request(error.config);
      } catch {
        console.error("Session expirée. Veuillez vous reconnecter.");
      }
    }
    return Promise.reject(error);
  }
);

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("access_token"); // Récupère toujours la dernière version
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  
export default api;