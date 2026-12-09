// src/app.js — ensamblaje de la app Express por capas (Semana 4), con validación y errores (Semana 5)
import express from 'express';
import morgan from 'morgan';
import productosRouter from './routes/productos.routes.js';
import categoriasRouter from './routes/categorias.routes.js';
import { mantenimiento } from './middlewares/mantenimiento.js';
import { manejadorErrores } from './middlewares/errores.js';

const app = express();

app.use(mantenimiento); // Reto 1 semana 4: debe ir antes que todo lo demás (Experimento 2 semana 4)
app.use(morgan('dev'));
app.use(express.json());

app.get('/', (req, res) => res.json({ nombre: 'CampusEats API', version: '1.0' }));
app.use('/api/productos', productosRouter);
app.use('/api/categorias', categoriasRouter);

app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));
app.use(manejadorErrores); // siempre al final de la cadena

export default app;
