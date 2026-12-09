# PostgreSQL + Prisma — Semanas 6 y 7

## Semana 6 · Prisma I (code-first)

```bash
docker compose up -d
cp .env.example .env
npm install
npx prisma migrate dev --name init
npm run seed
```

Esto crea las tablas `productos`, `categorias` y `movimientos_stock` a partir de `prisma/schema.prisma`, y `productos.service.js` queda persistido en PostgreSQL en vez del arreglo en memoria de la Semana 4.

## Semana 7 · Prisma II: relaciones, consultas y transacciones

- **Relación 1:N** — `Categoria.productos[]` ↔ `Producto.categoriaId`: `GET /api/productos` hace `include: { categoria: true }` (JOIN); `GET /api/categorias` hace `_count` (consulta agregada).
- **Transacción** — `PATCH /api/productos/:id/stock` usa `prisma.$transaction([...])` para crear el registro de movimiento **y** actualizar el stock como una sola operación atómica: si una falla, ninguna se aplica.

```bash
npm run dev
curl http://localhost:3000/api/productos
curl -X PATCH http://localhost:3000/api/productos/1/stock -H "Content-Type: application/json" -d "{\"tipo\":\"ENTRADA\",\"cantidad\":10}"
```

## Checklist — Hito 2 · Avance 1

- [x] API CRUD funcional con PostgreSQL + Prisma
- [x] Arquitectura por capas (`routes → controllers → services`)
- [x] Colección de Postman (`docs/postman/CampusEats.postman_collection.json`)
- [x] Relación entre entidades y al menos una transacción
