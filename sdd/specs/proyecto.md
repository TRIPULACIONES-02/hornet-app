# Especificación del proyecto

## Qué es
Reto "Desafío de Tripulaciones" (bootcamp The Bridge, diciembre 2026) con Hornetsecurity, proveedor de seguridad para Microsoft 365.
Ventas quiere encontrar **pymes españolas de unos 250–300 empleados** que puedan comprar sus productos y saber cómo abordarlas.

La app permite al vendedor escribir el **dominio** de una empresa y saber si usa Microsoft 365, qué productos ofrecerle, con qué enfoque y cuánto podría valer; y ver en un **mapa de calor de España** dónde están las pymes objetivo.

Tres equipos: **Full Stack** (esta app), **Data Science** (datos sintéticos y modelo de predicción con su propia API) y **Ciberseguridad** (revisa todo).
No hay datos reales: todo es sintético.

Entrega: 17/12/2026. Exposición: 18/12/2026.

## Pantallas
| Ruta | Pantalla | Estado |
|---|---|---|
| `/login` | Acceso | Hecha |
| `/` | Mapa de España | Mapa base hecho; la capa de calor espera los datos de Data |
| `/scan` | Escanear dominio | Pendiente: API de Data y aprobación de Ciber |
| `/leads` | Leads (empresas en seguimiento) | Pendiente: datos de Data |
| `/campaigns` | Campañas | Pendiente: depende de los leads |
| `/users` | Usuarios (solo admin) | Hecha |

## Endpoints
Hechos:
```
GET    /api/health              ¿Responde el servidor y la base de datos?        (pública)
GET    /api/docs                Documentación interactiva (Swagger)               (pública)
POST   /api/auth/login          { email, password } -> { user } + cookie          (pública, máx. 10 intentos/15 min)
POST   /api/auth/logout         Borra la cookie                                   (sesión)
GET    /api/auth/me             -> { user }                                       (sesión)
GET    /api/users               -> { users }                                      (admin)
POST   /api/users               { email, password, role } -> { user }             (admin)
PATCH  /api/users/:id           { isActive } -> { user }                          (admin)
```
Previstos `[POR CONFIRMAR con Data y Ciber]` (propuesta del CLAUDE.md original del equipo):
```
POST   /api/scans               { domain }  -> resultado del escaneo
GET    /api/companies           filtros: provincia, empleados, Windows, producto, competidor, probabilidad
GET    /api/companies/:id
POST   /api/leads   PATCH /api/leads/:id   POST /api/leads/:id/activities
GET    /api/heatmap             puntos agregados para el mapa
GET    /api/campaigns   POST /api/campaigns   GET /api/campaigns/:id   POST /api/campaigns/:id/leads
```

## Base de datos
Hecha (`backend/sql/schema.sql`):
```
users (id, email, password_hash, role [sales|admin], is_active, created_at)
```
Prevista `[POR CONFIRMAR: depende de los datos de Data]`: `companies`, `fingerprints`, `scores`, `leads`, `lead_activities`, `campaigns`, `campaign_leads` y catálogos (`provinces`, `products`, `competitors`).

## Forecast (propuesta)
```
forecast anual = suma por producto de: probabilidad × empleados × precio por usuario y mes × 12
```
Los precios son **supuestos**, no datos oficiales: la web debe mostrarlo junto a la cifra.
