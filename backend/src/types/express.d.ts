// Añade "user" a la petición de Express: lo rellena el middleware verifyToken
// con el usuario que ha iniciado sesión.
import type { PublicUser } from "../models/users.model.ts";

declare global {
  namespace Express {
    interface Request {
      user?: PublicUser;
    }
  }
}

export {};
