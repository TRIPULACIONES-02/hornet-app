# Reglas de seguridad (guía de Ciberseguridad)

Ciberseguridad revisa el código. Estas reglas no se saltan.

| Regla | Cómo se cumple |
|---|---|
| Sin secretos en el repositorio | `.env` en `.gitignore`; solo se sube `.env.example` sin valores. Los secretos se pasan por canal privado |
| Sin datos reales ni datasets en el repositorio | `/data/`, `*.csv`, modelos en `.gitignore`. Los datos de Data se importan desde fuera |
| SQL siempre con parámetros | `$1, $2...` en `models/`. Prohibido construir SQL pegando textos |
| Validar todo lo que llega a la API | `express-validator` en `validators/` + `validateFields` |
| Toda ruta exige sesión salvo `/api/health` y `/api/auth/login` | `verifyToken` en cada router; `requireAdmin` en lo de administración |
| Sesión (JWT) solo en cookie `httpOnly` + `Secure` + `SameSite=Strict` | `utils/sessionCookie.ts`. Prohibido `localStorage`/`sessionStorage` para tokens |
| Contraseñas cifradas | `bcryptjs` con coste 12 |
| Sin HTML crudo en React | Prohibido `dangerouslySetInnerHTML` |
| Errores sin detalles internos | `errorHandler`: nunca stacktraces, rutas ni mensajes de la base de datos |
| Dominios de usuarios: guard anti-SSRF antes de cualquier petición | `utils/ssrfGuard.ts` (ver `specs/features/004-ssrf-guard.md`) |
| Cabeceras de seguridad | `helmet`, con la CSP abierta solo a `tile.openstreetmap.org` para el mapa |
| Fuerza bruta | Máximo 10 intentos de login cada 15 minutos por IP |
| Base de datos no accesible desde Internet | En Render, sin IPs permitidas salvo un momento para crear el primer admin |
| Si se cuela una credencial | Avisar a Ciber en el momento: se considera comprometida y se cambia |
