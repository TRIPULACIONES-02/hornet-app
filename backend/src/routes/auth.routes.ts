import { Router } from "express";
import { login, logout, me } from "../controllers/auth.controller.ts";
import { loginLimiter } from "../middlewares/loginLimiter.ts";
import { validateFields } from "../middlewares/validateFields.ts";
import { verifyToken } from "../middlewares/verifyToken.ts";
import { validateLogin } from "../validators/auth.validators.ts";

// Un enrutador agrupa las rutas de un mismo tema
const authRoutes = Router();

authRoutes.post("/login", loginLimiter, validateLogin, validateFields, login);
authRoutes.post("/logout", verifyToken, logout);
authRoutes.get("/me", verifyToken, me);

export default authRoutes;
