// prisma/seed.js — datos iniciales para probar la relación Categoria → Producto
import { PrismaClient } from '@prisma/client';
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

  console.log('Seed aplicado.');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
