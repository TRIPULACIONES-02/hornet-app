import { Router } from "express";
import { addUser, listUsers, updateActive } from "../controllers/users.controller.ts";
import { requireAdmin } from "../middlewares/requireAdmin.ts";
import { validateFields } from "../middlewares/validateFields.ts";
import { verifyToken } from "../middlewares/verifyToken.ts";
import { validateCreateUser, validateUpdateActive } from "../validators/users.validators.ts";

// Gestión de usuarios: todas las rutas exigen sesión Y rol admin
const usersRoutes = Router();

usersRoutes.use(verifyToken, requireAdmin);

usersRoutes.get("/", listUsers);
usersRoutes.post("/", validateCreateUser, validateFields, addUser);
usersRoutes.patch("/:id", validateUpdateActive, validateFields, updateActive);

export default usersRoutes;
