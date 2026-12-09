// servidor.js — API CRUD de productos con http nativo
import http from 'node:http';

// "Base de datos" en memoria: se pierde al reiniciar el proceso
let productos = [
  { id: 1, nombre: 'Almuerzo del día', precio: 12000, stock: 25 },
  { id: 2, nombre: 'Jugo natural', precio: 4000, stock: 50 },
  { id: 3, nombre: 'Café campesino', precio: 2500, stock: 100 },
];
let siguienteId = 4;

// --- Ayudantes: lo que un framework haría por nosotros ---

function responderJson(res, codigo, datos) {
  res.writeHead(codigo, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(datos === null ? '' : JSON.stringify(datos));
}

function leerBody(req) {
  return new Promise((resolve, reject) => {
    let cuerpo = '';
    req.on('data', (pedazo) => { cuerpo += pedazo; });
    req.on('end', () => {
      if (cuerpo === '') return resolve(null);
      try {
        resolve(JSON.parse(cuerpo));
      } catch {
        reject(new Error('JSON inválido'));
      }
    });
    req.on('error', reject);
  });
}

// Reto 2 (semana 3): precio negativo → 400, nombre duplicado → 409
function validarProducto(body, { ignorarId = null } = {}) {
  if (body.precio !== undefined && body.precio < 0) {
    return { error: 'El precio no puede ser negativo' };
  }
  if (body.nombre !== undefined) {
    const repetido = productos.some((p) => p.nombre === body.nombre && p.id !== ignorarId);
    if (repetido) return { error: `Ya existe un producto llamado "${body.nombre}"`, conflicto: true };
  }
  return null;
}

// Actualización parcial compartida por PUT y PATCH (experimento 4 prueba PATCH)
function aplicarCambios(producto, body) {
  if (body.nombre !== undefined) producto.nombre = body.nombre;
  if (body.precio !== undefined) producto.precio = body.precio;
  if (body.stock !== undefined) producto.stock = body.stock;
  return producto;
}

// --- El servidor: un gran enrutador manual ---
const servidor = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const partes = url.pathname.split('/').filter(Boolean); // '/api/productos/2' → ['api','productos','2']

  if (partes[0] !== 'api' || partes[1] !== 'productos') {
    return responderJson(res, 404, { error: 'Ruta no encontrada' });
  }

  const id = partes[2] ? Number(partes[2]) : null;

  try {
    // GET /api/productos → listar todos (con filtro opcional ?disponibles=true)
    if (req.method === 'GET' && id === null) {
      let resultado = productos;
      if (url.searchParams.get('disponibles') === 'true') {
        resultado = productos.filter((p) => p.stock > 0);
      }
      return responderJson(res, 200, resultado);
    }

    // GET /api/productos/:id → ver uno
    if (req.method === 'GET') {
      const producto = productos.find((p) => p.id === id);
      if (!producto) return responderJson(res, 404, { error: 'Producto no encontrado' });
      return responderJson(res, 200, producto);
    }

    // POST /api/productos → crear (Reto 2: valida precio y nombre)
    if (req.method === 'POST' && id === null) {
      const body = await leerBody(req);
      if (!body || !body.nombre || typeof body.precio !== 'number') {
        return responderJson(res, 400, { error: 'nombre y precio (número) son obligatorios' });
      }
      const errorValidacion = validarProducto(body);
      if (errorValidacion) {
        return responderJson(res, errorValidacion.conflicto ? 409 : 400, { error: errorValidacion.error });
      }
      const nuevo = {
        id: siguienteId++,
        nombre: body.nombre,
        precio: body.precio,
        stock: body.stock ?? 0,
      };
      productos.push(nuevo);
      return responderJson(res, 201, nuevo);
    }

    // PUT /api/productos/:id → actualizar (reemplazo/edición de campos enviados)
    if (req.method === 'PUT' && id !== null) {
      const producto = productos.find((p) => p.id === id);
      if (!producto) return responderJson(res, 404, { error: 'Producto no encontrado' });
      const body = await leerBody(req);
      if (!body) return responderJson(res, 400, { error: 'Body requerido' });
      const errorValidacion = validarProducto(body, { ignorarId: id });
      if (errorValidacion) {
        return responderJson(res, errorValidacion.conflicto ? 409 : 400, { error: errorValidacion.error });
      }
      return responderJson(res, 200, aplicarCambios(producto, body));
    }

    // PATCH /api/productos/:id → actualización parcial (experimento 4 de la semana 3)
    if (req.method === 'PATCH' && id !== null) {
      const producto = productos.find((p) => p.id === id);
      if (!producto) return responderJson(res, 404, { error: 'Producto no encontrado' });
      const body = await leerBody(req);
      if (!body) return responderJson(res, 400, { error: 'Body requerido' });
      const errorValidacion = validarProducto(body, { ignorarId: id });
      if (errorValidacion) {
        return responderJson(res, errorValidacion.conflicto ? 409 : 400, { error: errorValidacion.error });
      }
      return responderJson(res, 200, aplicarCambios(producto, body));
    }

    // DELETE /api/productos/:id → eliminar
    if (req.method === 'DELETE' && id !== null) {
      const existe = productos.some((p) => p.id === id);
      if (!existe) return responderJson(res, 404, { error: 'Producto no encontrado' });
      productos = productos.filter((p) => p.id !== id);
      return responderJson(res, 204, null);
    }

    return responderJson(res, 405, { error: `Método ${req.method} no permitido` });
  } catch (error) {
    const codigo = error.message === 'JSON inválido' ? 400 : 500;
    return responderJson(res, codigo, { error: error.message });
  }
});

servidor.listen(4000, () => {
  console.log('CampusEats (nativo) en http://localhost:4000');
});
