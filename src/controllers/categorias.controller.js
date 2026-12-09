// src/controllers/categorias.controller.js
import * as servicio from '../services/categorias.service.js';

export async function listar(req, res, next) {
  try { res.json(await servicio.listar()); }
  catch (error) { next(error); }
}

export async function crear(req, res, next) {
  try { res.status(201).json(await servicio.crear(req.body)); }
  catch (error) { next(error); }
}

export async function eliminar(req, res, next) {
  try { await servicio.eliminar(Number(req.params.id)); res.status(204).end(); }
  catch (error) { next(error); }
}
