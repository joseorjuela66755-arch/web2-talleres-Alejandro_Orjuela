// src/middlewares/role.middleware.js — Hito 3: restringe una ruta a ciertos roles (va DESPUÉS de verificarToken)
import { noAutenticado, prohibido } from '../utils/errores.js';

export function autorizarRoles(...roles) {
  return (req, res, next) => {
    if (!req.usuario) return next(noAutenticado());
    if (!roles.includes(req.usuario.rol)) {
      return next(prohibido(`Tu rol (${req.usuario.rol}) no puede hacer esto. Roles permitidos: ${roles.join(', ')}`));
    }
    next();
  };
}
