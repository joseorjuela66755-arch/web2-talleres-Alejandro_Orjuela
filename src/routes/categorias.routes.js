// src/routes/categorias.routes.js — Semana 7
import { Router } from 'express';
import { body, param } from 'express-validator';
import * as controlador from '../controllers/categorias.controller.js';
import { validar } from '../middlewares/validar.js';

const router = Router();

router.get('/', controlador.listar);
router.post(
  '/',
  body('nombre').trim().notEmpty().withMessage('El nombre es obligatorio').isLength({ max: 60 }),
  validar,
  controlador.crear
);
router.delete('/:id', param('id').isInt({ min: 1 }), validar, controlador.eliminar);

export default router;
