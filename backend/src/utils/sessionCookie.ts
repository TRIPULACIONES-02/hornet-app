import type { CookieOptions } from "express";

// Nombre de la cookie que guarda la sesión (el JWT)
export const COOKIE_NAME = "token";

// Duración de la sesión: 2 horas
export const SESSION_HOURS = 2;

// Opciones de la cookie (lo exige la guía de Ciberseguridad):
// - httpOnly: el JavaScript del navegador no puede leerla (protege frente a XSS)
// - secure: solo viaja por HTTPS (los navegadores aceptan http://localhost como seguro)
// - sameSite strict: no se envía en peticiones que vienen de otras webs (protege frente a CSRF)
export const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "strict",
  path: "/",
};
