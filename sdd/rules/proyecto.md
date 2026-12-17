# Reglas del proyecto

## Stack
| Parte | Tecnología |
|---|---|
| Lenguaje | TypeScript en modo estricto (decisión del equipo) |
| Backend | Node 24 + Express 5. Node ejecuta los `.ts` directamente (sin compilar) |
| Base de datos | PostgreSQL con `pg` y SQL escrito a mano (sin ORM) |
| Frontend | React 19 + Vite + React Router, mobile first |
| Mapa | Leaflet + react-leaflet con teselas de OpenStreetMap |
| Despliegue | Render: un único servicio (el backend entrega también el frontend) + PostgreSQL de Render |

Versiones **exactas** (`save-exact=true` en `.npmrc`) y `package-lock.json` subido a GitHub. Se instala con `npm ci`.
Cada librería nueva se apunta en `docs/security/herramientas-y-versiones.md` y se avisa a Ciberseguridad.

## Estructura
```
hornet-app/
├── backend/
│   ├── index.ts            Arranca el servidor (listen)
│   ├── app.ts              Construye la app: middlewares y rutas
│   ├── sql/schema.sql      Tablas de la base de datos
│   ├── test/               Tests de los módulos críticos
│   └── src/
│       ├── config/         env.ts (variables) y database.ts (conexión)
│       ├── routes/         Qué dirección llama a qué controlador
│       ├── validators/     Reglas de validación (express-validator)
│       ├── middlewares/    verifyToken, requireAdmin, validateFields, loginLimiter, errorHandler
│       ├── controllers/    Lógica de cada petición
│       ├── models/         Consultas SQL (los únicos que tocan la base de datos)
│       ├── utils/          regex, httpError, sessionCookie, ssrfGuard
│       ├── docs/           openapi.ts (descripción de la API para Swagger)
│       ├── scripts/        createUser.ts (crear el primer admin)
│       └── types/          Tipos globales (req.user)
└── frontend/
    └── src/
        ├── components/     Piezas reutilizables (Navbar, FormField, SpainMap...)
        ├── context/        AuthContext (sesión)
        ├── hooks/          useAuth, usePageTitle
        ├── pages/          Una pantalla por archivo
        ├── services/       Llamadas a la API (apiClient + un archivo por tema)
        ├── styles/         global.css, components.css, pages.css
        └── utils/          regex y mapViews
```
Recorrido de una petición: `routes → validators → middlewares → controllers → models`.

## Convenciones
- **Inglés** en lo técnico: carpetas, archivos, funciones, variables, tablas, columnas, rutas, campos JSON.
- **Español** en comentarios, textos de la web, documentación y commits.
- **Comentarios cortos** en cada sección importante: qué hace y por qué.
- Toda función `async` lleva su `await` y su `try/catch`. En los modelos, el `catch` anota el error con `console.error` y lo relanza con `throw error`.
- Imports con la extensión del archivo: `import app from "./app.ts"`.
- Respuestas de error de la API: `{ "message": "..." }` o, en validaciones, `{ "errors": [{ "field", "message" }] }`.
- Ramas `feature/...` y `fix/...`; nada directo a `main`. Commits en español: `feat: ...`, `fix: ...`, `docs: ...`.
- Sin líneas de atribución en los commits.
