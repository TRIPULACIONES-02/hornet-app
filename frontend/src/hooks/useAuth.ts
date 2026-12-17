import { useContext } from "react";
import { AuthContext, type AuthContextValue } from "../context/AuthContext.tsx";

// Hook para leer la sesión desde cualquier componente:
// const { user, isLoggedIn, isAdmin, login, logout } = useAuth();
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider.");
  }
  return context;
}
