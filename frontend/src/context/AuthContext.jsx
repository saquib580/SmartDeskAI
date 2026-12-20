
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(
    localStorage.getItem("access_token")
  );
  const [loading, setLoading] = useState(true);

  const saveToken = (accessToken) => {
    localStorage.setItem("access_token", accessToken);
    setToken(accessToken);
  };

  const clearSession = () => {
    localStorage.removeItem("access_token");
    setToken(null);
    setUser(null);
  };

  const fetchUser = async () => {
    const response = await api.get("/api/auth/me");

    // Supports either a direct user response or { user: ... }.
    const userData = response.data?.user ?? response.data;

    setUser(userData);
    return userData;
  };

  const refreshSession = async () => {
    const response = await api.post("/api/auth/refresh");

    const accessToken = response.data.access_token;

    if (!accessToken) {
      throw new Error("Refresh response did not contain an access token.");
    }

    saveToken(accessToken);
    return accessToken;
  };

  useEffect(() => {
    let active = true;

    const initializeAuth = async () => {
      try {
        const savedToken = localStorage.getItem("access_token");

        if (savedToken) {
          try {
            await fetchUser();

            if (!active) return;
            setLoading(false);
            return;
          } catch (error) {
            if (error.response?.status !== 401) {
              throw error;
            }
          }
        }

        // No access token, or the existing token has expired.
        await refreshSession();

        if (!active) return;

        await fetchUser();
      } catch {
        if (active) {
          clearSession();
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    initializeAuth();

    return () => {
      active = false;
    };
  }, []);

  const login = async (email, password) => {
    const response = await api.post("/api/auth/login", {
      email,
      password,
    });

    const accessToken = response.data.access_token;

    if (!accessToken) {
      throw new Error("Login response did not contain an access token.");
    }

    saveToken(accessToken);

    try {
      return await fetchUser();
    } catch (error) {
      clearSession();
      throw error;
    }
  };

  const logout = async () => {
    try {
      await api.post("/api/auth/logout");
    } catch (error) {
      console.error("Logout request failed:", error);
    } finally {
      clearSession();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
