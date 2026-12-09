// src/middlewares/mantenimiento.js — Reto 1 semana 4: 503 si MANTENIMIENTO=true
export function mantenimiento(req, res, next) {
  if (process.env.MANTENIMIENTO === 'true') {
    return res.status(503).json({ error: 'En mantenimiento' });
  }
  next();
}
