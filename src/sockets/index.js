// src/sockets/index.js — Hito 3: Socket.IO con autenticación JWT y salas por usuario/rol
import { Server } from 'socket.io';
import { usuarioDesdeToken } from '../services/auth.service.js';
import { logger } from '../config/logger.js';
import { origenPermitido } from '../config/cors.js';

let io = null;

export function iniciarSockets(servidorHttp) {
  io = new Server(servidorHttp, {
    cors: { origin: (origen, cb) => cb(null, !origen || origenPermitido(origen)) },
  });

  // El token viaja en el handshake: io(url, { auth: { token } }). Sin token válido no hay conexión.
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token ?? (socket.handshake.headers.authorization ?? '').replace(/^Bearer /, '');
      if (!token) return next(new Error('Falta el token'));
      socket.data.usuario = await usuarioDesdeToken(token);
      next();
    } catch (error) { next(new Error(error.message)); }
  });

  io.on('connection', (socket) => {
    const { id, rol, nombre } = socket.data.usuario;
    socket.join([`usuario:${id}`, `rol:${rol}`]);
    socket.emit('conectado', { id, nombre, rol });
    logger.info('socket conectado', { usuario: id, rol });
    socket.on('disconnect', () => logger.info('socket desconectado', { usuario: id }));
  });

  return io;
}

// Un pedido nuevo le interesa a la cocina (ADMIN) y a quien lo hizo; no se transmite a todos
export function emitirNuevoPedido(pedido) {
  io?.to('rol:ADMIN').to(`usuario:${pedido.usuarioId}`).emit('nuevo-pedido', pedido);
}

export function emitirPedidoActualizado(pedido) {
  io?.to('rol:ADMIN').to(`usuario:${pedido.usuarioId}`).emit('pedido-actualizado', pedido);
}

// El stock del menú es público: lo reciben todos los conectados para refrescar disponibilidad
export function emitirStock(productos) {
  io?.emit('stock-actualizado', productos.map(({ id, stock }) => ({ id, stock })));
}
