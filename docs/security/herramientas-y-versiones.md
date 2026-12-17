# Herramientas y versiones (para Ciberseguridad)

Fecha: 13/12/2026. Versiones **exactas** fijadas en cada `package-lock.json`. `npm audit`: 0 vulnerabilidades en backend y frontend.

## Plataforma
| Componente | Versión |
|---|---|
| Node.js | 24 LTS (`.nvmrc`; mínimo 24.11.0). Ejecuta TypeScript directamente quitando los tipos |
| PostgreSQL | 16 en Render (en local, cualquier versión reciente) |
| TypeScript | 6.0.3, solo para comprobar tipos |
| Hosting | Render: un servicio web (API + web) y una base de datos PostgreSQL |

## Backend (`backend/package.json`)
| Paquete | Versión | Para qué |
|---|---|---|
| express | 5.3.0 | Servidor y rutas |
| helmet | 9.0.0 | Cabeceras de seguridad (CSP, nosniff, HSTS...) |
| express-rate-limit | 8.7.6 | Máximo 10 intentos de login cada 15 minutos por IP |
| express-validator | 7.3.2 | Validar todo lo que llega a la API |
| cookie-parser | 1.4.7 | Leer la cookie de sesión |
| jsonwebtoken | 9.0.3 | Sesión JWT (HS256, 2 horas) |
| bcryptjs | 3.0.3 | Cifrar contraseñas (coste 12) |
| pg | 8.23.1 | PostgreSQL con consultas parametrizadas |
| morgan | 1.12.1 | Registro de peticiones en la consola |
| dotenv | 18.0.10 | Leer el archivo `.env` |
| swagger-ui-express | 5.0.1 (incluye swagger-ui-dist 5.36.0) | Página de documentación de la API en `/api/docs` |
| Desarrollo | typescript 6.0.3, supertest 7.3.2, @types/node 24.19.5, @types/express 5.0.6, @types/cookie-parser 1.4.10, @types/jsonwebtoken 9.0.10, @types/morgan 1.9.10, @types/pg 8.23.1, @types/supertest 7.2.1, @types/swagger-ui-express 4.1.8 | Tipos y tests |

## Frontend (`frontend/package.json`)
| Paquete | Versión | Para qué |
|---|---|---|
| react / react-dom | 19.3.1 | Interfaz |
| react-router-dom | 7.18.7 | Navegación entre pantallas |
| leaflet | 1.9.4 | Mapa |
| react-leaflet | 5.0.0 | Leaflet como componentes de React |
| @fontsource/bai-jamjuree | 5.3.1 | Tipografía servida desde nuestro dominio (sin Google Fonts) |
| Desarrollo | vite 8.4.2, @vitejs/plugin-react 6.3.1, typescript 6.0.3, @types/react 19.3.3, @types/react-dom 19.3.0, @types/leaflet 1.9.23 | Empaquetar y tipos |

## Inventario completo (SBOM)
Incluye también las dependencias indirectas. Se genera dentro de `backend/` y de `frontend/`:
```
npm sbom --sbom-format cyclonedx > sbom.cdx.json
npm sbom --sbom-format cyclonedx --omit dev > sbom-produccion.cdx.json
```

## Superficie expuesta
| Endpoint | Acceso | Protecciones |
|---|---|---|
| `GET /api/health` | Público | Solo dice si responden el servidor y la base de datos |
| `GET /api/docs` | Público | Documentación Swagger (solo lectura). Misma CSP que el resto: no se desactiva helmet |
| `POST /api/auth/login` | Público | Validación, 10 intentos/15 min, mismo mensaje si falla email o contraseña |
| `POST /api/auth/logout`, `GET /api/auth/me` | Sesión | Cookie `httpOnly` + `Secure` + `SameSite=Strict` |
| `GET/POST /api/users`, `PATCH /api/users/:id` | Admin | Sesión + rol admin + validación |
| Resto de rutas | Público | Entregan la web (en producción) |

Servicio externo: el navegador pide las imágenes del mapa a `https://tile.openstreetmap.org`, el único origen externo permitido por la CSP.
Para probar con sesión, pedid un usuario al equipo Full Stack por canal privado.
