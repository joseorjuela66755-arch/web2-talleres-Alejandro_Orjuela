// src/middlewares/errores.js — Semana 5: manejador de errores centralizado (4 parámetros, siempre al final)
import { ErrorHttp } from '../utils/errores.js';
import { logger } from '../config/logger.js';

export function manejadorErrores(err, req, res, next) {
  if (err instanceof ErrorHttp) {
    return res.status(err.codigo).json({ error: err.message });
  }
  // Errores conocidos de Prisma (Semana 6/7)
  if (err.code === 'P2002') {
    return res.status(409).json({ error: `Valor duplicado en el campo: ${err.meta?.target}` });
  }
  if (err.code === 'P2003') { // Hito 3: borrar algo que otros registros referencian (p. ej. un producto con pedidos)
    return res.status(409).json({ error: 'No se puede completar la operación: hay registros relacionados' });
  }
  if (err.code === 'P2025') {
    return res.status(404).json({ error: 'Recurso no encontrado' });
  }
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSON mal formado' });
  logger.error('Error no controlado', { mensaje: err.message, stack: err.stack });
  res.status(500).json({ error: 'Error interno del servidor' });
}
