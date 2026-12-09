// src/routes/auth.routes.js — Hito 3: POST /register, POST /login, GET /perfil
import { Router } from 'express';
import { body } from 'express-validator';
import * as controlador from '../controllers/auth.controller.js';
import { validar } from '../middlewares/validar.js';
import { verificarToken } from '../middlewares/auth.middleware.js';

const router = Router();

const reglaEmail = body('email').trim().toLowerCase().isEmail().withMessage('El correo no es válido').isLength({ max: 120 });

router.post(
  '/register',
  body('nombre').trim().notEmpty().withMessage('El nombre es obligatorio').isLength({ max: 80 }),
  reglaEmail,
  body('password').isString().isLength({ min: 8, max: 72 }).withMessage('La contraseña debe tener entre 8 y 72 caracteres'),
  validar,
  controlador.register
);

router.post(
  '/login',
  reglaEmail,
  body('password').isString().notEmpty().withMessage('La contraseña es obligatoria'),
  validar,
  controlador.login
);

router.get('/perfil', verificarToken, controlador.perfil);

export default router;
