## Feature 002: Gestión de usuarios (admin)

### Qué necesita el vendedor
Que un administrador pueda dar de alta vendedores y quitarles el acceso, sin usar la terminal.

### Qué se hace
- **Backend:** `GET /api/users`, `POST /api/users`, `PATCH /api/users/:id` (activar/desactivar), todas con `verifyToken` + `requireAdmin`. Un admin no puede desactivarse a sí mismo. El primer admin se crea con `npm run create-user -- email admin` (pide la contraseña sin mostrarla).
- **Frontend:** pantalla `/users`, visible solo para admin: formulario de alta (email, contraseña inicial, rol) y lista con botón Activar/Desactivar.

### Reglas que aplican
Solo admin; contraseña de mínimo 12 caracteres con letras y números; al desactivar a alguien, su sesión deja de valer en la siguiente petición.

### Cómo se comprueba
- [x] Tests: `/api/users` sin sesión → 401; `requireAdmin` deja pasar solo a admin.
- [x] En el navegador: un vendedor no ve "Usuarios" y si escribe `/users` vuelve al mapa; un admin crea y desactiva usuarios.
