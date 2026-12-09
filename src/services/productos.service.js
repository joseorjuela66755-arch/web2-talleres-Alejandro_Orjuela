// src/services/productos.service.js — Semana 6 (Prisma) + Semana 7 (relación e include, transacción)
import prisma from '../config/database.js';
import { noEncontrado, conflicto, datosInvalidos } from '../utils/errores.js';

export async function listar({ disponibles, categoriaId } = {}) {
  return prisma.producto.findMany({
    where: {
      stock: disponibles ? { gt: 0 } : undefined,
      categoriaId: categoriaId ?? undefined,
    },
    include: { categoria: true }, // Semana 7: consulta con relación (JOIN)
    orderBy: { id: 'asc' },
  });
}

export async function buscarPorId(id) {
  return prisma.producto.findUnique({
    where: { id },
    include: { categoria: true, movimientos: true },
  });
}

export async function crear({ nombre, precio, stock = 0, categoriaId }) {
  if (precio < 0) throw datosInvalidos('El precio no puede ser negativo');
  const existente = await prisma.producto.findUnique({ where: { nombre } });
  if (existente) throw conflicto(`Ya existe un producto llamado "${nombre}"`);
  if (categoriaId !== undefined) {
    const categoria = await prisma.categoria.findUnique({ where: { id: categoriaId } });
    if (!categoria) throw datosInvalidos(`No existe la categoría ${categoriaId}`);
  }
  return prisma.producto.create({ data: { nombre, precio, stock, categoriaId } });
}

export async function actualizar(id, cambios) {
  const producto = await prisma.producto.findUnique({ where: { id } });
  if (!producto) throw noEncontrado('Producto no encontrado');
  if (cambios.precio !== undefined && cambios.precio < 0) {
    throw datosInvalidos('El precio no puede ser negativo');
  }
  return prisma.producto.update({
    where: { id },
    data: {
      nombre: cambios.nombre ?? undefined,
      precio: cambios.precio ?? undefined,
      stock: cambios.stock ?? undefined,
      categoriaId: cambios.categoriaId ?? undefined,
    },
  });
}

// Semana 7 — Reto: ajustar stock registrando el movimiento, de forma atómica
// (si cualquiera de las dos operaciones falla, ninguna se aplica).
export async function ajustarStock(id, { tipo, cantidad }) {
  const producto = await prisma.producto.findUnique({ where: { id } });
  if (!producto) throw noEncontrado('Producto no encontrado');

  const delta = tipo === 'ENTRADA' ? cantidad : -cantidad;
  if (producto.stock + delta < 0) throw conflicto('Stock insuficiente para esa salida');

  const [movimiento, productoActualizado] = await prisma.$transaction([
    prisma.movimientoStock.create({ data: { productoId: id, tipo, cantidad } }),
    prisma.producto.update({ where: { id }, data: { stock: { increment: delta } } }),
  ]);

  return { movimiento, producto: productoActualizado };
}

export async function eliminar(id) {
  const producto = await prisma.producto.findUnique({ where: { id } });
  if (!producto) throw noEncontrado('Producto no encontrado');
  await prisma.producto.delete({ where: { id } });
}
