// src/services/categorias.service.js — Semana 7: lado "uno" de la relación 1:N con Producto
import prisma from '../config/database.js';
import { noEncontrado, conflicto } from '../utils/errores.js';

export async function listar() {
  return prisma.categoria.findMany({
    include: { _count: { select: { productos: true } } }, // consulta agregada
    orderBy: { id: 'asc' },
  });
}

export async function crear({ nombre }) {
  const existente = await prisma.categoria.findUnique({ where: { nombre } });
  if (existente) throw conflicto(`Ya existe la categoría "${nombre}"`);
  return prisma.categoria.create({ data: { nombre } });
}

export async function eliminar(id) {
  const categoria = await prisma.categoria.findUnique({ where: { id } });
  if (!categoria) throw noEncontrado('Categoría no encontrada');
  await prisma.categoria.delete({ where: { id } }); // productos.categoriaId queda en null
}
