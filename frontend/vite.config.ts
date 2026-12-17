import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Configuración de Vite: plugin de React y puerto 5173.
// En local, todo lo que empieza por /api se reenvía al backend (puerto 3000).
// Así el navegador cree que web y API son la misma dirección y la cookie de sesión funciona.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:3000",
    },
  },
});
