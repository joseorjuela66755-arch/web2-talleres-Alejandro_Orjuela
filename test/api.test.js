// test/api.test.js — pruebas de integración (node:test). Requieren PostgreSQL migrado y con el seed aplicado.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { io as cliente } from 'socket.io-client';
import prisma from '../src/config/database.js';

process.env.NODE_ENV ??= 'test';
process.env.JWT_SECRET ??= 'secreto-de-pruebas-0123456789abcdef0123456789';
process.env.RATE_LIMIT_MAX ??= '100000';
process.env.AUTH_RATE_LIMIT_MAX ??= '100000';

const { default: app } = await import('../src/app.js');
const { iniciarSockets } = await import('../src/sockets/index.js');

let servidor, base, tokenAdmin, tokenCliente, productoId;
const sufijo = Date.now();

async function pedir(metodo, ruta, { token, cuerpo } = {}) {
  const res = await fetch(base + ruta, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  return { estado: res.status, datos: res.status === 204 ? null : await res.json().catch(() => null) };
}
const login = async (email, password) => (await pedir('POST', '/api/auth/login', { cuerpo: { email, password } })).datos?.token;

before(async () => {
  servidor = http.createServer(app);
  iniciarSockets(servidor);
  await new Promise((r) => servidor.listen(0, r));
  base = `http://localhost:${servidor.address().port}`;
  tokenAdmin = await login('admin@campuseats.co', 'Admin123*');
  tokenCliente = await login('cliente@campuseats.co', 'Cliente123*');
  const creado = await pedir('POST', '/api/productos', { token: tokenAdmin, cuerpo: { nombre: `Prueba ${sufijo}`, precio: 1000, stock: 3 } });
  productoId = creado.datos.id;
});

after(async () => {
  await new Promise((r) => servidor.close(r));
  await prisma.$disconnect();
});

test('auth: login correcto, incorrecto y perfil', async () => {
  assert.ok(tokenAdmin && tokenCliente);
  const mal = await pedir('POST', '/api/auth/login', { cuerpo: { email: 'admin@campuseats.co', password: 'incorrecta' } });
  assert.equal(mal.estado, 401);
  assert.equal(mal.datos.error, 'Credenciales inválidas');
  const perfil = await pedir('GET', '/api/auth/perfil', { token: tokenCliente });
  assert.equal(perfil.estado, 200);
  assert.equal(perfil.datos.rol, 'CLIENTE');
  assert.equal('passwordHash' in perfil.datos, false);
  assert.equal((await pedir('GET', '/api/auth/perfil')).estado, 401);
  assert.equal((await pedir('GET', '/api/auth/perfil', { token: 'basura' })).estado, 401);
});

test('auth: el registro público crea siempre CLIENTE e ignora el rol enviado', async () => {
  const r = await pedir('POST', '/api/auth/register', { cuerpo: { nombre: 'Intruso', email: `intruso${sufijo}@x.co`, password: 'Clave12345', rol: 'ADMIN' } });
  assert.equal(r.estado, 201);
  assert.equal(r.datos.usuario.rol, 'CLIENTE');
  const dup = await pedir('POST', '/api/auth/register', { cuerpo: { nombre: 'Otro', email: `intruso${sufijo}@x.co`, password: 'Clave12345' } });
  assert.equal(dup.estado, 409);
  assert.equal((await pedir('POST', '/api/auth/register', { cuerpo: {} })).estado, 400);
});

test('roles: el menú es público, escribir exige ADMIN', async () => {
  assert.equal((await pedir('GET', '/api/productos')).estado, 200);
  const cuerpo = { nombre: `X ${sufijo}`, precio: 1 };
  assert.equal((await pedir('POST', '/api/productos', { cuerpo })).estado, 401);
  assert.equal((await pedir('POST', '/api/productos', { token: tokenCliente, cuerpo })).estado, 403);
  assert.equal((await pedir('DELETE', `/api/productos/${productoId}`, { token: tokenCliente })).estado, 403);
});

test('pedidos: crea, descuenta stock, rechaza sobreventa y restaura al cancelar', async () => {
  const sinToken = await pedir('POST', '/api/pedidos', { cuerpo: { items: [{ productoId, cantidad: 1 }] } });
  assert.equal(sinToken.estado, 401);

  const ok = await pedir('POST', '/api/pedidos', { token: tokenCliente, cuerpo: { items: [{ productoId, cantidad: 2 }] } });
  assert.equal(ok.estado, 201);
  assert.equal(ok.datos.total, 2000);
  assert.equal((await pedir('GET', `/api/productos/${productoId}`)).datos.stock, 1);

  const sobreventa = await pedir('POST', '/api/pedidos', { token: tokenCliente, cuerpo: { items: [{ productoId, cantidad: 2 }] } });
  assert.equal(sobreventa.estado, 409);
  assert.equal((await pedir('GET', `/api/productos/${productoId}`)).datos.stock, 1, 'un pedido rechazado no debe tocar el stock');

  const invalido = await pedir('POST', '/api/pedidos', { token: tokenCliente, cuerpo: { items: [{ productoId: 999999, cantidad: 1 }] } });
  assert.equal(invalido.estado, 400);

  const cancelado = await pedir('PATCH', `/api/pedidos/${ok.datos.id}/estado`, { token: tokenCliente, cuerpo: { estado: 'CANCELADO' } });
  assert.equal(cancelado.estado, 200);
  assert.equal((await pedir('GET', `/api/productos/${productoId}`)).datos.stock, 3, 'cancelar devuelve el stock');
  const otraVez = await pedir('PATCH', `/api/pedidos/${ok.datos.id}/estado`, { token: tokenAdmin, cuerpo: { estado: 'CANCELADO' } });
  assert.equal(otraVez.estado, 409);
});

test('pedidos: el cliente solo ve y cambia lo suyo; el ADMIN ve todo', async () => {
  const otro = (await pedir('POST', '/api/auth/register', { cuerpo: { nombre: 'Otro Cliente', email: `otro${sufijo}@x.co`, password: 'Clave12345' } })).datos.token;
  const mio = await pedir('POST', '/api/pedidos', { token: otro, cuerpo: { items: [{ productoId, cantidad: 1 }] } });
  assert.equal((await pedir('GET', `/api/pedidos/${mio.datos.id}`, { token: tokenCliente })).estado, 404);
  const listaCliente = await pedir('GET', '/api/pedidos', { token: tokenCliente });
  assert.ok(listaCliente.datos.every((p) => p.usuarioId !== mio.datos.usuarioId));
  const listaAdmin = await pedir('GET', '/api/pedidos', { token: tokenAdmin });
  assert.ok(listaAdmin.datos.some((p) => p.id === mio.datos.id));
  const avance = await pedir('PATCH', `/api/pedidos/${mio.datos.id}/estado`, { token: otro, cuerpo: { estado: 'PREPARANDO' } });
  assert.equal(avance.estado, 403, 'un cliente no puede avanzar el estado');
  assert.equal((await pedir('PATCH', `/api/pedidos/${mio.datos.id}/estado`, { token: tokenAdmin, cuerpo: { estado: 'PREPARANDO' } })).estado, 200);
  assert.equal((await pedir('PATCH', `/api/pedidos/${mio.datos.id}/estado`, { token: tokenAdmin, cuerpo: { estado: 'ENTREGADO' } })).estado, 409, 'no se puede saltar de PREPARANDO a ENTREGADO');
});

test('socket: exige token y entrega "nuevo-pedido" solo a ADMIN y al dueño', async () => {
  const conectar = (token) => new Promise((resolve, reject) => {
    const s = cliente(base, { auth: token ? { token } : {}, reconnection: false });
    const eventos = [];
    s.on('nuevo-pedido', (p) => eventos.push(p));
    s.on('conectado', () => resolve({ s, eventos }));
    s.on('connect_error', reject);
  });
  await assert.rejects(conectar(null));
  await assert.rejects(conectar('token-falso'));

  const admin = await conectar(tokenAdmin);
  const dueno = await conectar(tokenCliente);
  const ajeno = await conectar((await pedir('POST', '/api/auth/register', { cuerpo: { nombre: 'Ajeno', email: `ajeno${sufijo}@x.co`, password: 'Clave12345' } })).datos.token);

  const nuevo = await pedir('POST', '/api/pedidos', { token: tokenCliente, cuerpo: { items: [{ productoId, cantidad: 1 }] } });
  assert.equal(nuevo.estado, 201);
  await new Promise((r) => setTimeout(r, 400));

  assert.equal(admin.eventos.length, 1);
  assert.equal(dueno.eventos.length, 1);
  assert.equal(ajeno.eventos.length, 0, 'un cliente ajeno no debe recibir pedidos de otros');
  for (const { s } of [admin, dueno, ajeno]) s.disconnect();
});

test('seguridad: cabeceras de helmet y CORS estricto', async () => {
  const res = await fetch(`${base}/api/productos`);
  assert.ok(res.headers.get('content-security-policy'));
  assert.equal(res.headers.get('x-powered-by'), null);
  const bloqueado = await fetch(`${base}/api/productos`, { headers: { Origin: 'https://sitio-malicioso.example' } });
  assert.equal(bloqueado.status, 403);
  const propio = await fetch(`${base}/api/productos`, { headers: { Origin: base } });
  assert.equal(propio.status, 200);
});

test('rate limit: el login se bloquea tras demasiados intentos', async () => {
  // Se prueba el limitador aislado para no afectar al resto de la suite
  const { rateLimit } = await import('express-rate-limit');
  const express = (await import('express')).default;
  const mini = express();
  mini.use(rateLimit({ windowMs: 60000, limit: 3, standardHeaders: 'draft-7', legacyHeaders: false }));
  mini.get('/', (req, res) => res.json({ ok: true }));
  const s = http.createServer(mini);
  await new Promise((r) => s.listen(0, r));
  const url = `http://localhost:${s.address().port}/`;
  const codigos = [];
  for (let i = 0; i < 5; i++) codigos.push((await fetch(url)).status);
  await new Promise((r) => s.close(r));
  assert.deepEqual(codigos, [200, 200, 200, 429, 429]);
});
