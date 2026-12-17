import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { getCurrentUser, loginUser, logoutUser, type User } from "../services/auth.service.ts";

// "loading": todavía preguntando al servidor si hay sesión
type AuthStatus = "loading" | "ready" | "error";

export interface AuthContextValue {
  user: User | null;
  status: AuthStatus;
  isLoggedIn: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

// Almacén de la sesión al que puede acceder cualquier componente
export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  // Al abrir la web preguntamos al servidor si ya hay sesión (la cookie la envía el navegador)
  useEffect(() => {
    async function loadSession() {
      try {
        setUser(await getCurrentUser());
        setStatus("ready");
      } catch {
        setStatus("error");
      }
    }
    void loadSession();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      setUser(await loginUser(email, password));
    } catch (error) {
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } catch (error) {
      console.error("Error al cerrar sesión:", (error as Error).message);
    } finally {
      // Aunque falle la petición, en esta pantalla dejamos de considerar la sesión abierta
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      status,
      isLoggedIn: user !== null,
      isAdmin: user?.role === "admin",
      login,
      logout,
    }),
    [user, status, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
