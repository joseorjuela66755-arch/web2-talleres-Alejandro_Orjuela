// src/controllers/pedidos.controller.js — Hito 3
import * as servicio from '../services/pedidos.service.js';

export async function listar(req, res, next) {
  try { res.json(await servicio.listar(req.usuario)); }
  catch (error) { next(error); }
}

export async function obtener(req, res, next) {
  try { res.json(await servicio.buscarPorId(Number(req.params.id), req.usuario)); }
  catch (error) { next(error); }
}

export async function crear(req, res, next) {
  try { res.status(201).json(await servicio.crear(req.usuario.id, req.body.items)); }
  catch (error) { next(error); }
}

export async function cambiarEstado(req, res, next) {
  try { res.json(await servicio.cambiarEstado(Number(req.params.id), req.body.estado, req.usuario)); }
  catch (error) { next(error); }
}
