// src/routes/productos.routes.js — Semana 5: reglas → validar → controller
import { Router } from 'express';
import { body, param, query } from 'express-validator';
import * as controlador from '../controllers/productos.controller.js';
import { validar } from '../middlewares/validar.js';
import { requiereApiKey } from '../middlewares/apiKey.js';

const router = Router();

const reglasProducto = [
  body('nombre').trim().notEmpty().withMessage('El nombre es obligatorio')
    .isLength({ max: 80 }).withMessage('Máximo 80 caracteres'),
  body('precio').isInt({ min: 0 }).withMessage('El precio debe ser un entero ≥ 0'),
  body('stock').optional().isInt({ min: 0 }).withMessage('El stock debe ser un entero ≥ 0'),
  body('categoriaId').optional().isInt({ min: 1 }).withMessage('categoriaId debe ser un entero positivo'),
];

router.get(
  '/',
  query('categoriaId').optional().isInt({ min: 1 }).withMessage('categoriaId debe ser un entero positivo'),
  validar,
  controlador.listar
);

router.get('/:id', param('id').isInt({ min: 1 }).withMessage('El id debe ser un entero positivo'), validar, controlador.obtener);

router.post('/', reglasProducto, validar, controlador.crear);

router.put(
  '/:id',
  param('id').isInt({ min: 1 }),
  reglasProducto,
  validar,
  controlador.actualizar
);

// Semana 7: ajuste de stock transaccional
router.patch(
  '/:id/stock',
  param('id').isInt({ min: 1 }),
  body('tipo').isIn(['ENTRADA', 'SALIDA']).withMessage('tipo debe ser ENTRADA o SALIDA'),
  body('cantidad').isInt({ min: 1 }).withMessage('cantidad debe ser un entero positivo'),
  validar,
  controlador.ajustarStock
);

router.delete(
  '/:id',
  param('id').isInt({ min: 1 }),
  validar,
  requiereApiKey, // Reto 2 semana 4
  controlador.eliminar
);

export default router;
