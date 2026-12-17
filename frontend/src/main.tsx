import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
// Tipografía de la web de Hornetsecurity, servida desde nuestro propio dominio (sin Google Fonts)
import "@fontsource/bai-jamjuree/latin-300.css";
import "@fontsource/bai-jamjuree/latin-400.css";
import "@fontsource/bai-jamjuree/latin-500.css";
import "@fontsource/bai-jamjuree/latin-600.css";
import App from "./App.tsx";
import { AuthProvider } from "./context/AuthContext.tsx";
import "./styles/global.css";
import "./styles/components.css";
import "./styles/pages.css";

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("No se encontró el elemento #root en index.html");
}

// Punto de entrada. De fuera hacia dentro: el enrutador, la sesión y la aplicación.
createRoot(rootElement).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
