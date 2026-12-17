import type { NextFunction, Request, Response } from "express";

// Solo deja pasar a los administradores. Va siempre DESPUÉS de verifyToken.
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "No tienes permiso para hacer esto." });
  }
  next();
}
