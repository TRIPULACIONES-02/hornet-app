# hornet-app — Full Stack

Backend API + frontend mapa de calor para la herramienta de ventas de Hornet Security.

## Estructura

`
backend/
  app/
    routes/     # endpoints de la API
    models/     # modelos de base de datos
    services/   # lógica de negocio (incluye llamada a hornet-data API)
  db/           # migraciones y esquema
frontend/
  src/          # código fuente (componentes, páginas)
  public/       # assets estáticos
`

## Flujo principal

1. Usuario introduce un dominio
2. Backend consulta infraestructura (OSINT/fingerprinting Windows)
3. Backend llama a la API de Data Science para obtener score de lead y productos
4. Frontend muestra resultado + actualiza mapa de calor

## Setup

Ver ackend/README.md y rontend/README.md para instrucciones específicas de cada parte.

## PRs

Todas las PRs requieren revisión del equipo **ciberseguridad** antes de merge.
