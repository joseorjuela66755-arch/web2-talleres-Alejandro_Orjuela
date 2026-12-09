// src/routes/pedidos.routes.js — Hito 3: todas exigen sesión; el alcance (propios vs todos) lo aplica el service
import { Router } from 'express';
import { body, param } from 'express-validator';
import * as controlador from '../controllers/pedidos.controller.js';
import { validar } from '../middlewares/validar.js';
import { verificarToken } from '../middlewares/auth.middleware.js';
import { autorizarRoles } from '../middlewares/role.middleware.js';

const router = Router();
router.use(verificarToken);

const idValido = param('id').isInt({ min: 1 }).withMessage('El id debe ser un entero positivo');

router.get('/', autorizarRoles('ADMIN', 'CLIENTE'), controlador.listar);
router.get('/:id', autorizarRoles('ADMIN', 'CLIENTE'), idValido, validar, controlador.obtener);

router.post(
  '/',
  autorizarRoles('ADMIN', 'CLIENTE'),
  body('items').isArray({ min: 1, max: 30 }).withMessage('items debe ser un arreglo de 1 a 30 elementos'),
  body('items.*.productoId').isInt({ min: 1 }).withMessage('productoId debe ser un entero positivo').toInt(),
  body('items.*.cantidad').isInt({ min: 1, max: 20 }).withMessage('cantidad debe estar entre 1 y 20').toInt(),
  validar,
  controlador.crear
);

router.patch(
  '/:id/estado',
  autorizarRoles('ADMIN', 'CLIENTE'),
  idValido,
  body('estado').isIn(['PREPARANDO', 'LISTO', 'ENTREGADO', 'CANCELADO']).withMessage('estado inválido'),
  validar,
  controlador.cambiarEstado
);

export default router;
