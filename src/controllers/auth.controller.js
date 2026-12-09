// src/controllers/auth.controller.js — Hito 3
import * as servicio from '../services/auth.service.js';

export async function register(req, res, next) {
  try { res.status(201).json(await servicio.registrar(req.body)); }
  catch (error) { next(error); }
}

export async function login(req, res, next) {
  try { res.json(await servicio.iniciarSesion(req.body)); }
  catch (error) { next(error); }
}

export function perfil(req, res) {
  res.json(req.usuario);
}
