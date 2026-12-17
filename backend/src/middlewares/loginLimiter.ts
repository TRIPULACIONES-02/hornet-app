import { rateLimit } from "express-rate-limit";

// Frena los ataques de fuerza bruta: máximo 10 intentos de login cada 15 minutos por IP
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Demasiados intentos. Espera unos minutos y vuelve a probar." },
});
