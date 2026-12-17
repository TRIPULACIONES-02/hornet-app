import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.ts";
import Loader from "./Loader.tsx";
import StatusMessage from "./StatusMessage.tsx";

// Protege pantallas: sin sesión envía al login; con adminOnly, además exige rol admin.
// Si todo está bien, muestra la pantalla que corresponda (Outlet).
export default function ProtectedRoute({ adminOnly = false }: { adminOnly?: boolean }) {
  const { status, isLoggedIn, isAdmin } = useAuth();
  const location = useLocation();

  if (status === "loading") {
    return <Loader text="Comprobando la sesión…" />;
  }
  if (status === "error") {
    return (
      <StatusMessage type="error" title="Sin conexión">
        No se puede conectar con el servidor. Recarga la página en unos segundos.
      </StatusMessage>
    );
  }
  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (adminOnly && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
