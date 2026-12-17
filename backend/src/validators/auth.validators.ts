import { body } from "express-validator";

// Reglas para el login. El segundo parámetro de body() es el mensaje de error del campo.
// La contraseña solo tiene que venir escrita: la regla de contraseña fuerte es para crear usuarios.
export const validateLogin = [
  body("email", "Escribe un email válido.").isString().trim().toLowerCase().isEmail().isLength({ max: 254 }),
  body("password", "Escribe tu contraseña.").isString().isLength({ min: 1, max: 200 }),
];
