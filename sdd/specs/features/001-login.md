## Feature 001: Login

### Qué necesita el vendedor
Entrar en la app con su email y contraseña. Solo el equipo de ventas puede entrar.

### Qué se hace
- **Backend:** `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`. La sesión es un JWT de 2 horas que viaja **solo** en una cookie `httpOnly`. `verifyToken` comprueba la cookie y que el usuario siga activo. Máximo 10 intentos de login cada 15 minutos por IP.
- **Frontend:** pantalla `/login`; `AuthContext` pregunta a `/api/auth/me` al abrir la web; `ProtectedRoute` manda al login si no hay sesión; botón "Salir".

### Reglas que aplican
Sesión solo en cookie, contraseñas con bcryptjs, mismo mensaje si falla el email o la contraseña, validación de todo lo que llega.

### Cómo se comprueba
- [x] Tests de `test/auth.test.ts` y el de fuerza bruta de `test/security.test.ts`.
- [x] En el navegador: sin sesión lleva a `/login`; contraseña mala → "Email o contraseña incorrectos."; al entrar vuelve a la pantalla que se pidió; "Salir" cierra la sesión.
