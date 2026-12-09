// src/config/logger.js — Semana 16: logs con winston (consola siempre; archivos si LOG_FILE=true)
import winston from 'winston';

const { combine, timestamp, errors, json, colorize, printf } = winston.format;
const produccion = process.env.NODE_ENV === 'production';

const formatoLegible = combine(
  colorize(),
  timestamp({ format: 'HH:mm:ss' }),
  printf(({ level, message, timestamp: hora, ...extra }) => {
    const detalle = Object.keys(extra).length ? ` ${JSON.stringify(extra)}` : '';
    return `${hora} ${level} ${message}${detalle}`;
  })
);

const transports = [new winston.transports.Console()];
if (process.env.LOG_FILE === 'true') {
  transports.push(
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' })
  );
}

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL ?? (produccion ? 'http' : 'debug'),
  silent: process.env.NODE_ENV === 'test',
  format: produccion ? combine(timestamp(), errors({ stack: true }), json()) : formatoLegible,
  transports,
});

// Puente para morgan: cada línea de acceso HTTP pasa por winston
export const streamMorgan = { write: (mensaje) => logger.http(mensaje.trim()) };
