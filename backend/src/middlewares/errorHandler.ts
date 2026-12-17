import type { NextFunction, Request, Response } from "express";
import { HttpError } from "../utils/httpError.ts";

// Se ejecuta cuando ninguna ruta coincide con la dirección pedida
export function notFound(req: Request, res: Response) {
  res.status(404).json({ message: "Ruta no encontrada." });
}

// Manejador de errores: Express lo reconoce porque tiene 4 parámetros.
// Debe ir siempre el último. Nunca enviamos al cliente detalles internos.
export function errorHandler(error: unknown, req: Request, res: Response, _next: NextFunction) {
  // Errores que lanzamos nosotros a propósito (HttpError)
  if (error instanceof HttpError) {
    return res.status(error.status).json({ message: error.message });
  }

  const info = (typeof error === "object" && error !== null ? error : {}) as {
    type?: string;
    code?: string;
  };

  // El cuerpo de la petición no era un JSON válido
  if (info.type === "entity.parse.failed") {
    return res.status(400).json({ message: "El cuerpo de la petición no es un JSON válido." });
  }

  // El cuerpo de la petición es demasiado grande (más de 10 kB)
  if (info.type === "entity.too.large") {
    return res.status(413).json({ message: "El cuerpo de la petición es demasiado grande." });
  }

  // Código 23505 de PostgreSQL: se violó una restricción UNIQUE (ese dato ya existe)
  if (info.code === "23505") {
    return res.status(409).json({ message: "Ese dato ya existe." });
  }

  // Cualquier otro error: lo anotamos en la consola, pero al cliente no le damos detalles
  console.error("Error no controlado:", error);
  res.status(500).json({ message: "Error interno del servidor." });
}
