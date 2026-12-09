// src/routes/categorias.routes.js — Semana 7 · Hito 3: GET público; POST y DELETE solo ADMIN
import { Router } from 'express';
import { body, param } from 'express-validator';
import * as controlador from '../controllers/categorias.controller.js';
import { validar } from '../middlewares/validar.js';
import { verificarToken } from '../middlewares/auth.middleware.js';
import { autorizarRoles } from '../middlewares/role.middleware.js';

const router = Router();

router.get('/', controlador.listar);
router.post(
  '/',
  verificarToken,
  autorizarRoles('ADMIN'),
  body('nombre').trim().notEmpty().withMessage('El nombre es obligatorio').isLength({ max: 60 }),
  validar,
  controlador.crear
);
router.delete('/:id', verificarToken, autorizarRoles('ADMIN'), param('id').isInt({ min: 1 }), validar, controlador.eliminar);

export default router;
