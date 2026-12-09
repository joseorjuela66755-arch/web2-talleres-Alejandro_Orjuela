// src/services/pedidos.service.js — Hito 3: pedidos transaccionales (sin res.status: solo lanza ErrorHttp)
import prisma from '../config/database.js';
import { conflicto, datosInvalidos, noEncontrado, prohibido } from '../utils/errores.js';
import { emitirNuevoPedido, emitirPedidoActualizado, emitirStock } from '../sockets/index.js';
import { logger } from '../config/logger.js';

const incluir = {
  items: { include: { producto: { select: { id: true, nombre: true } } }, orderBy: { id: 'asc' } },
  usuario: { select: { id: true, nombre: true } },
};

// Transiciones válidas del ciclo de vida de un pedido
const TRANSICIONES = {
  PENDIENTE: ['PREPARANDO', 'CANCELADO'],
  PREPARANDO: ['LISTO', 'CANCELADO'],
  LISTO: ['ENTREGADO'],
  ENTREGADO: [],
  CANCELADO: [],
};

function notificar(fn, ...args) {
  try { fn(...args); } catch (error) { logger.error('fallo al emitir por socket', { mensaje: error.message }); }
}

export async function listar(usuario) {
  return prisma.pedido.findMany({
    where: usuario.rol === 'ADMIN' ? {} : { usuarioId: usuario.id }, // el cliente solo ve los suyos
    include: incluir,
    orderBy: { id: 'desc' },
  });
}

export async function buscarPorId(id, usuario) {
  const pedido = await prisma.pedido.findUnique({ where: { id }, include: incluir });
  // 404 (y no 403) para pedidos ajenos: no se revela que existen
  if (!pedido || (usuario.rol !== 'ADMIN' && pedido.usuarioId !== usuario.id)) throw noEncontrado('Pedido no encontrado');
  return pedido;
}

export async function crear(usuarioId, items) {
  const cantidades = new Map(); // se fusionan productos repetidos
  for (const { productoId, cantidad } of items) cantidades.set(productoId, (cantidades.get(productoId) ?? 0) + cantidad);
  const ids = [...cantidades.keys()];

  const { pedido, productos } = await prisma.$transaction(async (tx) => {
    const productos = await tx.producto.findMany({ where: { id: { in: ids } }, orderBy: { id: 'asc' } }); // orden fijo: evita deadlocks
    if (productos.length !== ids.length) throw datosInvalidos('Uno o más productos no existen');

    let total = 0;
    const lineas = [];
    for (const producto of productos) {
      const cantidad = cantidades.get(producto.id);
      // Descuento condicional y atómico: si otro pedido se llevó el stock entre medias, count = 0 y se aborta todo
      const { count } = await tx.producto.updateMany({ where: { id: producto.id, stock: { gte: cantidad } }, data: { stock: { decrement: cantidad } } });
      if (count === 0) throw conflicto(`Stock insuficiente de "${producto.nombre}"`);
      await tx.movimientoStock.create({ data: { productoId: producto.id, tipo: 'SALIDA', cantidad } });
      total += producto.precio * cantidad;
      lineas.push({ productoId: producto.id, cantidad, precioUnitario: producto.precio });
    }
    const pedido = await tx.pedido.create({ data: { usuarioId, total, items: { create: lineas } }, include: incluir });
    const actualizados = await tx.producto.findMany({ where: { id: { in: ids } }, select: { id: true, stock: true } });
    return { pedido, productos: actualizados };
  });

  // Después del commit: avisar nunca puede deshacer un pedido ya confirmado
  notificar(emitirNuevoPedido, pedido);
  notificar(emitirStock, productos);
  return pedido;
}

export async function cambiarEstado(id, nuevoEstado, usuario) {
  const pedido = await prisma.pedido.findUnique({ where: { id }, include: { items: true } });
  if (!pedido || (usuario.rol !== 'ADMIN' && pedido.usuarioId !== usuario.id)) throw noEncontrado('Pedido no encontrado');

  if (usuario.rol !== 'ADMIN' && !(nuevoEstado === 'CANCELADO' && pedido.estado === 'PENDIENTE')) {
    throw prohibido('Solo puedes cancelar tus pedidos mientras estén PENDIENTE');
  }
  if (!TRANSICIONES[pedido.estado].includes(nuevoEstado)) {
    throw conflicto(`No se puede pasar de ${pedido.estado} a ${nuevoEstado}`);
  }

  const { actualizado, productos } = await prisma.$transaction(async (tx) => {
    // updateMany con el estado esperado: dos cancelaciones simultáneas no devuelven el stock dos veces
    const { count } = await tx.pedido.updateMany({ where: { id, estado: pedido.estado }, data: { estado: nuevoEstado } });
    if (count === 0) throw conflicto('El pedido cambió de estado, vuelve a consultarlo');
    let productos = [];
    if (nuevoEstado === 'CANCELADO') {
      for (const { productoId, cantidad } of [...pedido.items].sort((a, b) => a.productoId - b.productoId)) {
        await tx.producto.update({ where: { id: productoId }, data: { stock: { increment: cantidad } } });
        await tx.movimientoStock.create({ data: { productoId, tipo: 'ENTRADA', cantidad } });
      }
      productos = await tx.producto.findMany({ where: { id: { in: pedido.items.map((i) => i.productoId) } }, select: { id: true, stock: true } });
    }
    return { actualizado: await tx.pedido.findUnique({ where: { id }, include: incluir }), productos };
  });

  notificar(emitirPedidoActualizado, actualizado);
  if (productos.length) notificar(emitirStock, productos);
  return actualizado;
}
