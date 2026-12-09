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


