// experimento4.js — Semana 3: POST y PATCH sobre el servidor nativo (servidor.js)
// Ejecutar primero: node servidor.js   (puerto 4000, en otra terminal)
// Luego:            node experimento4.js

async function crearProducto() {
  const respuesta = await fetch('http://localhost:4000/api/productos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nombre: 'Arepa con queso', precio: 3500, stock: 30 }),
  });
  const datos = await respuesta.json();
  console.log('POST  →', respuesta.status, datos);
  return datos;
}

async function patchProducto(id) {
  const respuesta = await fetch(`http://localhost:4000/api/productos/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stock: 25 }), // solo se modifica el stock, el resto no cambia
  });
  const datos = await respuesta.json();
  console.log('PATCH →', respuesta.status, datos);
}

const creado = await crearProducto();
await patchProducto(creado.id);
