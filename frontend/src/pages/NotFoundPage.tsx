import { Link } from "react-router-dom";
import StatusMessage from "../components/StatusMessage.tsx";
import { usePageTitle } from "../hooks/usePageTitle.ts";

export default function NotFoundPage() {
  usePageTitle("Página no encontrada");

  return (
    <section className="page">
      <StatusMessage type="empty" title="Página no encontrada">
        Esta dirección no existe. <Link to="/">Volver al mapa</Link>
      </StatusMessage>
    </section>
  );
}
