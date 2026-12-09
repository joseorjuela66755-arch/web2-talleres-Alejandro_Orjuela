// prisma/seed.js — datos iniciales (Hito 3: usuarios con hash bcrypt). Se puede ejecutar varias veces.
// CONTRASEÑAS DE DESARROLLO: solo para pruebas locales. Cámbialas en un despliegue real.
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const almuerzos = await prisma.categoria.upsert({
    where: { nombre: 'Almuerzos' }, update: {}, create: { nombre: 'Almuerzos' },
  });
  const bebidas = await prisma.categoria.upsert({
    where: { nombre: 'Bebidas' }, update: {}, create: { nombre: 'Bebidas' },
  });

  await prisma.producto.upsert({
    where: { nombre: 'Almuerzo del día' }, update: {},
    create: { nombre: 'Almuerzo del día', precio: 12000, stock: 25, categoriaId: almuerzos.id },
  });
  await prisma.producto.upsert({
    where: { nombre: 'Jugo natural' }, update: {},
    create: { nombre: 'Jugo natural', precio: 4000, stock: 50, categoriaId: bebidas.id },
  });
  await prisma.producto.upsert({
    where: { nombre: 'Café campesino' }, update: {},
    create: { nombre: 'Café campesino', precio: 2500, stock: 100, categoriaId: bebidas.id },
  });

  const usuarios = [
    { nombre: 'Administrador CampusEats', email: 'admin@campuseats.co', password: 'Admin123*', rol: 'ADMIN' },
    { nombre: 'Cliente de Prueba', email: 'cliente@campuseats.co', password: 'Cliente123*', rol: 'CLIENTE' },
  ];
  for (const { password, ...datos } of usuarios) {
    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.usuario.upsert({ where: { email: datos.email }, update: { ...datos, passwordHash }, create: { ...datos, passwordHash } });
  }

  console.log('Seed aplicado. Usuarios de prueba:');
  console.log('  ADMIN    admin@campuseats.co    Admin123*');
  console.log('  CLIENTE  cliente@campuseats.co  Cliente123*');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
