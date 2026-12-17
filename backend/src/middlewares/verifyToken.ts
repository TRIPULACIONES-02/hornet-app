import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.ts";
import { findById } from "../models/users.model.ts";
import { COOKIE_NAME } from "../utils/sessionCookie.ts";

const notLoggedIn = "Necesitas iniciar sesión.";

// Solo deja pasar a quien tenga una sesión válida.
// El token viaja en una cookie httpOnly: el JavaScript del navegador no puede leerla.
export async function verifyToken(req: Request, res: Response, next: NextFunction) {
  try {
    const token: unknown = req.cookies?.[COOKIE_NAME];
    if (typeof token !== "string") {
      return res.status(401).json({ message: notLoggedIn });
    }

    // Comprueba la firma y la caducidad. Fijamos el algoritmo para rechazar tokens trucados.
    let userId: number;
    try {
      const payload = jwt.verify(token, env.jwtSecret, { algorithms: ["HS256"] });
      if (typeof payload === "string" || typeof payload.id !== "number") {
        return res.status(401).json({ message: notLoggedIn });
      }
      userId = payload.id;
    } catch {
      return res.status(401).json({ message: "Sesión no válida o caducada. Vuelve a iniciar sesión." });
    }

    // El usuario tiene que seguir existiendo y estar activo
    const user = await findById(userId);
    if (!user || !user.isActive) {
      return res.status(401).json({ message: notLoggedIn });
    }

    // Guardamos el usuario para que lo use el controlador
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}
