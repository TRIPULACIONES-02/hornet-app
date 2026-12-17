import app from "./app.ts";
import { env } from "./src/config/env.ts";

// Arrancamos el servidor
app.listen(env.port, () => {
  console.log(`Servidor escuchando en http://localhost:${env.port}`);
});
