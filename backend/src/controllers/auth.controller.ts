import type { NextFunction, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.ts";
import { findByEmail } from "../models/users.model.ts";
import { COOKIE_NAME, SESSION_HOURS, cookieOptions } from "../utils/sessionCookie.ts";

const invalidMessage = "Email o contraseña incorrectos.";

// Contraseña cifrada "de relleno": si el email no existe comparamos igualmente con ella,
// así el login tarda lo mismo y no se puede averiguar qué emails están registrados
const dummyHash = bcrypt.hashSync("usuario-inexistente", 12);

// POST /api/auth/login
export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body as { email: string; password: string };

    const user = await findByEmail(email);
    const passwordIsCorrect = await bcrypt.compare(password, user?.passwordHash ?? dummyHash);

    // Mismo mensaje si falla el email, la contraseña o si el usuario está desactivado
    if (!user || !passwordIsCorrect || !user.isActive) {
      return res.status(401).json({ message: invalidMessage });
    }

    // Token firmado con el id y el rol, que caduca en 2 horas
    const token = jwt.sign({ id: user.id, role: user.role }, env.jwtSecret, {
      algorithm: "HS256",
      expiresIn: `${SESSION_HOURS}h`,
    });

    // El token va SOLO en la cookie, nunca en el cuerpo de la respuesta
    res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: SESSION_HOURS * 60 * 60 * 1000 });
    res.json({ user: { id: user.id, email: user.email, role: user.role } });
  } catch (error) {
    next(error);
  }
}

// POST /api/auth/logout (necesita sesión): borra la cookie
export async function logout(req: Request, res: Response, next: NextFunction) {
  try {
    res.clearCookie(COOKIE_NAME, cookieOptions);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
}

// GET /api/auth/me (necesita sesión): verifyToken deja el usuario en req.user
export async function me(req: Request, res: Response, next: NextFunction) {
  try {
    res.json({ user: req.user });
  } catch (error) {
    next(error);
  }
}
