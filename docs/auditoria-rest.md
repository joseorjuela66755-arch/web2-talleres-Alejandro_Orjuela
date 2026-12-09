# Auditoría REST — CampusEats API

| Método | Ruta | Descripción | 2xx éxito | 4xx/5xx posibles |
|---|---|---|---|---|
| GET | `/api/productos` | Listar (`?disponibles=true`, `?categoriaId=`) | 200 | 400 |
| GET | `/api/productos/:id` | Ver uno (incluye categoría y movimientos) | 200 | 400, 404 |
| POST | `/api/productos` | Crear | 201 | 400, 409 (nombre duplicado) |
| PUT | `/api/productos/:id` | Actualizar | 200 | 400, 404 |
| PATCH | `/api/productos/:id/stock` | Ajustar stock (transacción) | 200 | 400, 404, 409 (stock insuficiente) |
| DELETE | `/api/productos/:id` | Eliminar (requiere `x-api-key`) | 204 | 400, 401, 404 |
| GET | `/api/categorias` | Listar con conteo de productos | 200 | — |
| POST | `/api/categorias` | Crear | 201 | 400, 409 |
| DELETE | `/api/categorias/:id` | Eliminar | 204 | 400, 404 |

Convenciones verificadas: sustantivos en plural (`productos`, `categorias`), sin verbos en la URL, anidación de un solo nivel (`/productos/:id/stock`), filtros por query string, PUT reemplaza campos enviados, PATCH para el cambio puntual de stock.
