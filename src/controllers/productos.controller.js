// src/controllers/productos.controller.js — controllers async: el service hace I/O real (Prisma)
import * as servicio from '../services/productos.service.js';
import { noEncontrado } from '../utils/errores.js';

export async function listar(req, res, next) {
  try {
    res.json(await servicio.listar({
      disponibles: req.query.disponibles === 'true',
      categoriaId: req.query.categoriaId ? Number(req.query.categoriaId) : undefined,
    }));
  } catch (error) { next(error); }
}

export async function obtener(req, res, next) {
  try {
    const producto = await servicio.buscarPorId(Number(req.params.id));
    if (!producto) throw noEncontrado('Producto no encontrado');
    res.json(producto);
  } catch (error) { next(error); }
}

export async function crear(req, res, next) {
  try { res.status(201).json(await servicio.crear(req.body)); }
  catch (error) { next(error); }
}

export async function actualizar(req, res, next) {
  try { res.json(await servicio.actualizar(Number(req.params.id), req.body)); }
  catch (error) { next(error); }
}

export async function ajustarStock(req, res, next) {
  try { res.json(await servicio.ajustarStock(Number(req.params.id), req.body)); }
  catch (error) { next(error); }
}

export async function eliminar(req, res, next) {
  try { await servicio.eliminar(Number(req.params.id)); res.status(204).end(); }
  catch (error) { next(error); }
}
