// src/server.js — punto de arranque · Hito 3: servidor HTTP compartido por Express y Socket.IO
import 'dotenv/config';
import http from 'node:http';
import app from './app.js';
import { iniciarSockets } from './sockets/index.js';
import { logger } from './config/logger.js';

if (!process.env.JWT_SECRET) {
  console.error('Falta JWT_SECRET en el archivo .env (copia .env.example y define una clave larga y aleatoria).');
  process.exit(1);
}

const PUERTO = process.env.PORT ?? 3000;
const servidor = http.createServer(app);
iniciarSockets(servidor);

servidor.listen(PUERTO, () => {
  logger.info(`CampusEats API en http://localhost:${PUERTO} (HTTP + Socket.IO)`);
});
