# Decisiones

## Decidido por Full Stack
| Tema | Decisión | Por qué |
|---|---|---|
| Estructura | `backend/` y `frontend/` separados, como el proyecto "videojuegos-favoritos" | Estructura que el equipo conoce |
| Lenguaje | TypeScript | Recomendación del bootcamp |
| Ejecutar TypeScript | Node 24 lo ejecuta directamente; `tsc` solo comprueba tipos | Sin herramientas extra ni paso de compilación en el backend |
| Base de datos | PostgreSQL con `pg` y `sql/schema.sql` ejecutado en pgAdmin | Lo que el equipo ya usa |
| Contraseñas | `bcryptjs`, coste 12 | Conocida; sin compilar nada al instalar |
| Sesión | JWT de 2 horas en cookie `httpOnly` | Lo exige la guía de Ciber |
| Registro | No hay registro público: el admin crea los usuarios desde la pantalla "Usuarios"; el primer admin, con `npm run create-user` | Herramienta interna de ventas |
| Despliegue | Render, un único servicio que entrega API y web | Misma dirección: la cookie funciona y no hace falta CORS |
| Repositorio de trabajo | `julkpront/ProyectHornetS-FullStack`, con SHA-256 (recomendación de Ciber). Al final se integra en el repositorio de Ciberseguridad | |
| Sin herramientas extra | Sin husky, sin GitHub Actions, sin ESLint ni Prettier | Simplicidad |
| Tests | Solo los módulos críticos (login, sesión, protecciones, guard anti-SSRF), documentados en `tests.md` | Pedido en el alcance original |

## Pendiente con Data Science
| # | Pregunta | Por qué |
|---|---|---|
| D1 | ¿Qué datos de empresas nos pasáis? 3 filas de ejemplo | Para crear la tabla `companies` |
| D2 | ¿Qué recibe y qué devuelve vuestra API? Un ejemplo | Para conectar el escaneo |
| D3 | ¿Tenéis vuestra propia base de datos o usáis la nuestra? | Evitar datos duplicados |
| D4 | ¿Qué necesita el modelo además del dominio? | De un dominio no sacamos empleados ni sector |
| D5 | ¿Cuándo y en qué dirección estará vuestra API? | Planificar la integración |

## Pendiente con Ciberseguridad
| # | Pregunta | Por qué |
|---|---|---|
| C1 | ¿Qué miráis en cada revisión? | Hacerlo bien a la primera |
| C2 | Stack y librerías (`docs/security/herramientas-y-versiones.md`): ¿algo en contra? | Hay que consensuarlo |
| C3 | ¿Podemos consultar datos públicos de un dominio (DNS, cabeceras, tenant de Microsoft)? ¿Con qué dominio hacemos la demo? | Es lo único que toca empresas de fuera |
| C4 | El límite de login cuenta también los accesos correctos. ¿Lo cambiamos para contar solo los fallidos? | Una demo con muchos accesos podría bloquearse |
| C5 | Repositorio en SHA-256 (preview de GitHub): ¿algún problema con vuestras herramientas? | Funciona en GitHub; está en fase de prueba |

## Pendiente con el cliente (máximo dos emails, coordinados por el mentor)
- ¿Qué significa "Windows": equipos de empleados, Microsoft 365 o ambos? ¿Y "proteger sus bases de datos"?
- Catálogo de productos, competidores en España y si se aceptan precios orientativos.
