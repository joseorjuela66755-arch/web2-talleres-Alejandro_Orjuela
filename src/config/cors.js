// src/config/cors.js — Semana 14: CORS estricto (lista blanca) compartido por Express y Socket.IO
import cors from 'cors';
import { prohibido } from '../utils/errores.js';

// CORS_ORIGIN="https://miapp.up.railway.app,http://localhost:5173" (separados por coma)
const permitidos = (process.env.CORS_ORIGIN ?? 'http://localhost:3000').split(',').map((o) => o.trim()).filter(Boolean);

export const origenPermitido = (origen) => permitidos.includes(origen);

export const corsEstricto = cors((req, cb) => {
  const origen = req.headers.origin;
  let mismoOrigen = false;
  try { mismoOrigen = !!origen && new URL(origen).host === req.headers.host; } catch { /* origen mal formado: no coincide */ }
  // Sin Origin (curl, servidor a servidor) o el mismo host que sirve la app: permitido. Cualquier otro debe estar en la lista.
  if (!origen || mismoOrigen || origenPermitido(origen)) {
    return cb(null, { origin: true, methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], allowedHeaders: ['Content-Type', 'Authorization'], maxAge: 600 });
  }
  cb(prohibido('Origen no permitido por CORS'));
});
