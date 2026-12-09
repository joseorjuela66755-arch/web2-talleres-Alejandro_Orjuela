// src/app.js — ensamblaje de la app Express por capas (Semana 4), validación y errores (Semana 5)
// Hito 3 / extras: seguridad (S14: helmet, rate limit, CORS), logs (S16), Swagger (S16), frontend estático
import { readFileSync } from 'node:fs';
import express from 'express';
import morgan from 'morgan';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import authRouter from './routes/auth.routes.js';
import productosRouter from './routes/productos.routes.js';
import categoriasRouter from './routes/categorias.routes.js';
import pedidosRouter from './routes/pedidos.routes.js';
import { mantenimiento } from './middlewares/mantenimiento.js';
import { manejadorErrores } from './middlewares/errores.js';
import { corsEstricto } from './config/cors.js';
import { streamMorgan } from './config/logger.js';

const app = express();

app.set('trust proxy', 1); // detrás del proxy de Railway/Docker, la IP real viene en X-Forwarded-For (necesario para el rate limit)
app.disable('x-powered-by');

app.use(mantenimiento); // Reto 1 semana 4: debe ir antes que todo lo demás (Experimento 2 semana 4)

// Semana 14: cabeceras de seguridad. La CSP permite el script/estilo en línea del index.html y Google Fonts.
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:'],
      connectSrc: ["'self'", 'ws:', 'wss:'],
      upgradeInsecureRequests: null, // en http://localhost no se debe forzar https
    },
  },
}));
app.use(corsEstricto);

app.use(morgan(':method :url :status :res[content-length] - :response-time ms', { stream: streamMorgan }));

// Semana 14: límites de peticiones por IP (más estricto en login/registro contra fuerza bruta)
const limite = (max, mensaje) => rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: max,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: mensaje },
});
const limiteApi = limite(Number(process.env.RATE_LIMIT_MAX ?? 300), 'Demasiadas peticiones, intenta más tarde');
const limiteAuth = limite(Number(process.env.AUTH_RATE_LIMIT_MAX ?? 20), 'Demasiados intentos de autenticación, intenta en 15 minutos');

app.use(express.json({ limit: '100kb' }));

// Frontend (un solo archivo) y documentación
app.use(express.static(new URL('../public', import.meta.url).pathname));
const swagger = JSON.parse(readFileSync(new URL('../swagger.json', import.meta.url), 'utf8'));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swagger));

app.get('/api', (req, res) => res.json({ nombre: 'CampusEats API', version: '1.0' }));
app.get('/health', (req, res) => res.json({ estado: 'ok' })); // para el healthcheck de Railway/Docker

app.use('/api', limiteApi);
app.use('/api/auth', limiteAuth, authRouter);
app.use('/api/productos', productosRouter);
app.use('/api/categorias', categoriasRouter);
app.use('/api/pedidos', pedidosRouter);

app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));
app.use(manejadorErrores); // siempre al final de la cadena

export default app;
