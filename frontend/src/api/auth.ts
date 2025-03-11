import axios, { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from "axios";

interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const API_BASE_URL = "https://chait-production.up.railway.app/";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

export const signup = async (username: string, password: string) => {
  try {
    const response: AxiosResponse = await api.post("/api/signup", { username, password });
    return response.data;
  } catch (error) {
    console.error("Erreur lors de l'inscription :", error);
    throw error;
  }
};

export const login = async (username: string, password: string) => {
  try {
    const response: AxiosResponse<{ access_token: string }> = await api.post("/api/login", { username, password });
    localStorage.setItem("access_token", response.data.access_token);
    return response.data;
  } catch (error) {
    console.error("Erreur lors de la connexion :", error);
    throw error;
  }
};


export const logoutRequest = async (): Promise<void> => {
    try {
      await api.post("/api/logout");
    } catch (error) {
      console.error("Erreur lors du logout :", error);
      throw error;
    }
  };
  
export const refreshToken = async (): Promise<string> => {
  try {
    const response: AxiosResponse<{ access_token: string }> = await api.post("/api/refresh");
    localStorage.setItem("access_token", response.data.access_token);
    return response.data.access_token;
  } catch (error) {
    console.error("Erreur lors du refresh :", error);
    throw error;
  }
};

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

api.interceptors.response.use(
    (response: AxiosResponse) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as CustomAxiosRequestConfig;
      if (originalRequest && error.response?.status === 401 && !originalRequest._retry) {
        if (originalRequest.url?.includes("/api/refresh")) {
          return Promise.reject(error);
        }
        originalRequest._retry = true;
        try {
          const newToken = await refreshToken();
          originalRequest.headers.set('Authorization', `Bearer ${newToken}`);
          return api.request(originalRequest);
        } catch (refreshError) {
          console.error("Session expirée. Veuillez vous reconnecter.");
          return Promise.reject(refreshError);
        }
      }
      return Promise.reject(error);
    }
  );
  

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  
export default api;