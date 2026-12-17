import type { NextFunction, Request, Response } from "express";
import { validationResult } from "express-validator";

// Si alguna regla de validación anterior falló, responde 400 con la lista de errores
export function validateFields(req: Request, res: Response, next: NextFunction) {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    // Un solo mensaje por campo (el primero que falla)
    const errors = result.array({ onlyFirstError: true }).map((error) => {
      // "path" es el nombre del campo; no devolvemos el valor que se envió
      const field = error.type === "field" ? error.path : "body";
      return { field, message: error.msg as string };
    });
    return res.status(400).json({ errors });
  }

  // Todo correcto: pasamos al siguiente eslabón (el controlador)
  next();
}
