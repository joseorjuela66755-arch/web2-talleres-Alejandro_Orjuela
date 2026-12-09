// src/utils/errores.js — error semántico único para toda la app (Semana 5)
export class ErrorHttp extends Error {
  constructor(codigo, mensaje) {
    super(mensaje);
    this.codigo = codigo;
  }
}

export const noEncontrado = (m = 'Recurso no encontrado') => new ErrorHttp(404, m);
export const conflicto = (m = 'Conflicto con el estado actual') => new ErrorHttp(409, m);
export const datosInvalidos = (m = 'Datos inválidos') => new ErrorHttp(400, m);
// Hito 3: autenticación y autorización
export const noAutenticado = (m = 'No autenticado') => new ErrorHttp(401, m);
export const prohibido = (m = 'No tienes permiso para esta acción') => new ErrorHttp(403, m);
