import { body, param } from "express-validator";
import { emailPattern, passwordPattern } from "../utils/regex.ts";

// Reglas para crear un usuario (solo administradores).
// El segundo parámetro de body() es el mensaje de error del campo.
export const validateCreateUser = [
  body("email", "El email no tiene un formato válido.")
    .isString()
    .trim()
    .toLowerCase()
    .matches(emailPattern)
    .isLength({ max: 254 }),
  body("password", "La contraseña debe tener mínimo 12 caracteres, con al menos una letra y un número.")
    .isString()
    .matches(passwordPattern),
  body("role", "El rol debe ser sales o admin.").isIn(["sales", "admin"]),
];

// Reglas para activar o desactivar un usuario
export const validateUpdateActive = [
  param("id", "El identificador no es válido.").isInt({ min: 1 }).toInt(),
  body("isActive", "isActive debe ser true o false.").isBoolean({ strict: true }),
];
