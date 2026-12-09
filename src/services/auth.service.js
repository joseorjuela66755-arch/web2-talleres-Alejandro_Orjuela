// src/services/auth.service.js — Hito 3: registro, login y validación de tokens (sin res.status: solo lanza ErrorHttp)
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/database.js';
import { conflicto, noAutenticado } from '../utils/errores.js';

const RONDAS_HASH = 10;
// Hash de relleno: login compara siempre contra un hash, exista o no el correo (evita enumerar usuarios por tiempos)
const HASH_DE_RELLENO = bcrypt.hashSync('relleno-no-usar', RONDAS_HASH);

export const seleccionUsuario = { id: true, nombre: true, email: true, rol: true, creadoEn: true }; // nunca passwordHash

function secreto() {
  if (!process.env.JWT_SECRET) throw new Error('Falta JWT_SECRET');
  return process.env.JWT_SECRET;
}

function crearSesion(usuario) {
  const expiraEn = process.env.JWT_EXPIRES_IN ?? '1h'; // con unidad: 15m, 1h, 7d
  const token = jwt.sign({ rol: usuario.rol }, secreto(), { subject: String(usuario.id), expiresIn: expiraEn, algorithm: 'HS256' });
  return { token, tipo: 'Bearer', expiraEn, usuario };
}

// El registro público SIEMPRE crea CLIENTE: un ADMIN solo se crea con el seed o directamente en la base
export async function registrar({ nombre, email, password }) {
  const existente = await prisma.usuario.findUnique({ where: { email } });
  if (existente) throw conflicto('Ya existe una cuenta con ese correo');
  const passwordHash = await bcrypt.hash(password, RONDAS_HASH);
  const usuario = await prisma.usuario.create({ data: { nombre, email, passwordHash, rol: 'CLIENTE' }, select: seleccionUsuario });
  return crearSesion(usuario);
}

export async function iniciarSesion({ email, password }) {
  const fila = await prisma.usuario.findUnique({ where: { email } });
  const coincide = await bcrypt.compare(password, fila?.passwordHash ?? HASH_DE_RELLENO);
  if (!fila || !coincide) throw noAutenticado('Credenciales inválidas'); // mismo mensaje para correo y clave
  const { passwordHash, ...usuario } = fila;
  return crearSesion(usuario);
}

// Verifica firma y vigencia, y recarga al usuario: si lo borraron o le cambiaron el rol, se nota de inmediato
export async function usuarioDesdeToken(token) {
  let payload;
  try {
    payload = jwt.verify(token, secreto(), { algorithms: ['HS256'] });
  } catch (error) {
    throw noAutenticado(error.name === 'TokenExpiredError' ? 'El token expiró, inicia sesión de nuevo' : 'Token inválido');
  }
  const usuario = await prisma.usuario.findUnique({ where: { id: Number(payload.sub) }, select: seleccionUsuario });
  if (!usuario) throw noAutenticado('El usuario de este token ya no existe');
  return usuario;
}
