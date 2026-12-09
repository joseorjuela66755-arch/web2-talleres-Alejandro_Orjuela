// src/middlewares/auth.middleware.js — Hito 3: exige "Authorization: Bearer <token>" y deja el usuario en req.usuario
import { usuarioDesdeToken } from '../services/auth.service.js';
import { noAutenticado } from '../utils/errores.js';

export async function verificarToken(req, res, next) {
  try {
    const [esquema, token] = (req.headers.authorization ?? '').split(' ');
    if (esquema !== 'Bearer' || !token) throw noAutenticado('Falta el encabezado Authorization: Bearer <token>');
    req.usuario = await usuarioDesdeToken(token);
    next();
  } catch (error) { next(error); }
}
