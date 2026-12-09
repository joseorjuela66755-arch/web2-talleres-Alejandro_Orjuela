# Talleres, Experimentos y Proyecto · Programación Web 2

Repositorio individual con las entregas y el desarrollo del proyecto **CampusEats** del curso Programación Web 2 (238G8F) — Universidad de Caldas, 2026-2.

**Estudiante:** Alejandro Orjuela

## Estructura del Repositorio

El repositorio integra las entregas iniciales en formato documento y la arquitectura completa del backend **CampusEats** (Node.js, Express, Prisma y Docker):

* `src/` — Código fuente de la API REST (controladores, servicios, rutas, middlewares y configuración de base de datos).
* `prisma/` — Esquema de base de datos (`schema.prisma`) y script de datos iniciales (`seed.js`).
* `docs/` — Documentación técnica de laboratorios, auditoría REST y colección de pruebas en Postman (`CampusEats.postman_collection.json`).
* `docker-compose.yml` — Orquestación de contenedores para el entorno de base de datos.
* `servidor.js` / `package.json` — Punto de entrada y dependencias del proyecto.

## Contenido y Entregas

| Archivo / Carpeta | Semana | Tema / Descripción |
| :--- | :---: | :--- |
| `taller-semana-1.docx` | 1 | Disección de peticiones HTTP con curl, Postman y primer script Node |
| `experimento-1.docx` | 1 | Laboratorio de exploración: DNS, HTTP/HTTPS, GET vs HEAD, códigos de error, Content-Type |
| `eventloop.js`, `orden.js`, `experimento2.js` – `4.js` | 2-3 | Experimentos de asincronía, Event Loop y manejo de archivos en Node.js |
| `reflexion-semana-3.md` | 3 | Documento de reflexión sobre el desarrollo y arquitectura |
| `docs/laboratorio-semana-4.md` | 4 | Documentación del laboratorio de la semana 4 |
| `src/`, `prisma/`, `docs/auditoria-rest.md`, `docs/prisma-semana6-7.md` | 5-7 | Desarrollo de API REST CampusEats, auditoría REST, colección Postman e integración con Prisma ORM |



---

## Hito 3 y extras (semanas 8-17)

| Semana | Entrega | Dónde |
|---|---|---|
| 8-12 | **JWT con roles** (ADMIN, CLIENTE): `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/perfil` | `src/services/auth.service.js`, `src/middlewares/auth.middleware.js`, `src/middlewares/role.middleware.js` |
| 8-12 | **Pedidos transaccionales** (descuento de stock atómico, cancelación que devuelve stock) | `src/services/pedidos.service.js` |
| 8-12 | **Socket.IO** con autenticación JWT: eventos `nuevo-pedido`, `pedido-actualizado`, `stock-actualizado` | `src/sockets/index.js` |
| 8-12 | **Docker**: API + PostgreSQL | `Dockerfile`, `docker-compose.yml` |
| Plus | **Frontend** de un solo archivo servido por Express | `public/index.html` |
| 13 | **MCP** (servidor stdio, solo lectura): `listar_menu`, `buscar_producto`, `resumen_pedidos`, `consultar_pedidos` | `mcp-server.js` |
| 14 | **Seguridad**: `helmet` (CSP), `express-rate-limit`, CORS estricto | `src/app.js`, `src/config/cors.js` |
| 15 | **CI/CD**: GitHub Actions (PostgreSQL real + pruebas + build Docker) y despliegue en Railway | `.github/workflows/main.yml`, `railway.json` |
| 16 | **Swagger** en `/api-docs` y **logs** con winston | `swagger.json`, `src/config/logger.js` |

### Permisos

| Ruta | Público | CLIENTE | ADMIN |
|---|---|---|---|
| `GET /api/productos`, `GET /api/categorias` (menú) | ✔ | ✔ | ✔ |
| `POST/PUT/PATCH/DELETE` productos y categorías | ✘ | ✘ | ✔ |
| `POST /api/pedidos` | ✘ | ✔ | ✔ |
| `GET /api/pedidos` | ✘ | solo los suyos | todos |
| `PATCH /api/pedidos/:id/estado` | ✘ | solo cancelar un pedido propio `PENDIENTE` | cualquier transición válida |

El registro público siempre crea `CLIENTE`. El ADMIN se crea con el seed.

### Puesta en marcha

**A. Local (base en Docker, API con Node)**
```bash
npm install
cp .env.example .env                 # define JWT_SECRET
docker compose up -d campuseats-db
npx prisma migrate dev
npx prisma generate
npm run seed
npm run dev
```
Abre http://localhost:3000 (frontend), http://localhost:3000/api-docs (Swagger).

**B. Todo en Docker**
```bash
docker compose up -d --build
docker compose exec campuseats-api npm run seed
```

**Pruebas:** `npm test` (necesita la base migrada y con el seed aplicado).

**MCP (Claude Desktop):** agrega en `claude_desktop_config.json`
```json
{ "mcpServers": { "campuseats": { "command": "node", "args": ["C:/ruta/absoluta/al/proyecto/mcp-server.js"], "env": { "DATABASE_URL": "postgresql://campuseats:campuseats123@localhost:5434/campuseats_db?schema=public" } } } }
```

### Despliegue en Railway
1. En Railway: **New Project → Deploy from GitHub repo** y elige este repositorio. Railway detecta `railway.json` y construye el `Dockerfile`.
2. **+ New → Database → PostgreSQL**.
3. En el servicio de la API → **Variables**: `DATABASE_URL` = `${{Postgres.DATABASE_URL}}`, `JWT_SECRET` (valor largo y aleatorio), `NODE_ENV=production`, `CORS_ORIGIN` = la URL pública que Railway asigne (https://…up.railway.app).
4. En **Settings → Networking** pulsa *Generate Domain*.
5. El contenedor aplica las migraciones al arrancar (`prisma migrate deploy`). Para crear los usuarios de prueba una vez: `railway run npm run seed` (o cambia sus contraseñas antes de usarlo en producción).

### Estructura nueva
```
├── public/index.html          frontend (login, menú, pedidos, tiempo real)
├── mcp-server.js              servidor MCP
├── swagger.json               OpenAPI 3
├── Dockerfile, .dockerignore, docker-compose.yml, railway.json
├── .github/workflows/main.yml CI
├── test/api.test.js           pruebas de integración
├── prisma/migrations/20261208000000_hito3_usuarios_pedidos/
└── src/
    ├── config/logger.js, cors.js
    ├── sockets/index.js
    ├── routes/auth.routes.js, pedidos.routes.js
    ├── controllers/auth.controller.js, pedidos.controller.js
    ├── services/auth.service.js, pedidos.service.js
    └── middlewares/auth.middleware.js, role.middleware.js
```
