# Laboratorio de exploración — Semana 4 (Express: routing, middlewares y capas)

Los 5 experimentos de esta semana son comparativos/observacionales (se ejecutan modificando `src/app.js` temporalmente y observando el resultado). Se documentan aquí con el experimento, el cambio aplicado y la conclusión, para dejar evidencia sin tener que mantener 5 variantes del servidor.

## Experimento 1 — Líneas de código: nativo vs. Express

| | `servidor.js` (nativo) | `src/app.js` + capas (Express) |
|---|---|---|
| Enrutamiento | Cadena de `if` manual sobre `pathname`/`method` | `router.get/post/put/patch/delete('/ruta', …)` declarativo |
| Parseo de body | Función `leerBody()` propia con streams | `express.json()` (una línea) |
| Respuesta | `res.writeHead()` + `res.end(JSON.stringify())` | `res.status(c).json(datos)` |

**Conclusión:** Express no agrega funcionalidad nueva — automatiza exactamente lo que ya se escribió a mano en la Semana 3 (parseo, enrutamiento, respuesta), reduciendo el código repetido por endpoint.

## Experimento 2 — Middleware registrado antes vs. después de las rutas

```javascript
app.use('/api/productos', productosRouter);
app.use(miMiddleware); // después de las rutas
```
**Resultado:** `miMiddleware` nunca se ejecuta para peticiones a `/api/productos`, porque Express procesa los middlewares **en el orden en que se registran**; si una ruta ya respondió, el resto de la cadena no se alcanza.
**Conclusión:** el orden de `app.use()` importa — por eso `mantenimiento` se registra antes que cualquier router en `src/app.js`.

## Experimento 3 — Middleware que olvida `next()`

```javascript
function middlewareRoto(req, res, next) {
  console.log('paso por aquí');
  // falta next()
}
```
**Resultado:** la petición se queda colgada (timeout del cliente) — Express nunca continúa a la siguiente función de la cadena ni responde nada.
**Conclusión:** todo middleware que no termine la respuesta (`res.json()`, `res.end()`) **debe** llamar `next()`, o la petición nunca concluye.

## Experimento 4 — Parámetros de ruta como texto: `===` vs `==`

```javascript
req.params.id === 1   // false — req.params.id siempre es string: "1" === 1 → false
req.params.id == 1    // true  — == convierte tipos antes de comparar
Number(req.params.id) === 1 // true — conversión explícita, la forma correcta
```
**Conclusión:** `req.params.id` **siempre** es `string`, nunca `number`. Comparar con `===` sin convertir primero es un error común; por eso en `validateId`/validadores siempre se hace `Number(req.params.id)` antes de comparar o validar.

## Experimento 5 — Orden de rutas: `/:id` antes de `/disponibles`

```javascript
router.get('/:id', controlador.obtener);        // registrada primero
router.get('/disponibles', controlador.disponibles); // nunca se alcanza
```
**Resultado:** `GET /api/productos/disponibles` entra a `/:id` con `id = "disponibles"`, no a la ruta específica.
**Conclusión:** las rutas **más específicas van primero**; las rutas con parámetros variables (`/:id`) deben registrarse después de las rutas literales, o las literales quedan inalcanzables. En CampusEats esto se resuelve usando un query string (`?disponibles=true`) en vez de una ruta literal paralela a `/:id`, evitando el conflicto por diseño.
