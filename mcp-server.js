// mcp-server.js — Semana 13: servidor MCP (Model Context Protocol) por stdio, SOLO LECTURA.
// Permite que un cliente MCP (p. ej. Claude Desktop) consulte el menú y los pedidos de CampusEats.
// IMPORTANTE: en stdio, stdout es el canal del protocolo; por eso aquí no se usa console.log ni el logger.
import 'dotenv/config';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import prisma from './src/config/database.js';

const servidor = new McpServer({ name: 'campuseats', version: '1.0.0' });

const texto = (datos) => ({ content: [{ type: 'text', text: JSON.stringify(datos, null, 2) }] });

servidor.tool(
  'listar_menu',
  'Lista los productos del menú con precio (COP), stock y categoría.',
  { soloDisponibles: z.boolean().optional().describe('true = solo productos con stock'), categoria: z.string().optional().describe('Nombre de la categoría, p. ej. Bebidas') },
  async ({ soloDisponibles, categoria }) => {
    const productos = await prisma.producto.findMany({
      where: { stock: soloDisponibles ? { gt: 0 } : undefined, categoria: categoria ? { nombre: { equals: categoria, mode: 'insensitive' } } : undefined },
      include: { categoria: { select: { nombre: true } } },
      orderBy: { id: 'asc' },
    });
    return texto(productos.map((p) => ({ id: p.id, nombre: p.nombre, precio: p.precio, stock: p.stock, categoria: p.categoria?.nombre ?? null })));
  }
);

servidor.tool(
  'buscar_producto',
  'Busca productos por texto en el nombre.',
  { texto: z.string().min(1).describe('Texto a buscar') },
  async ({ texto: q }) => {
    const productos = await prisma.producto.findMany({ where: { nombre: { contains: q, mode: 'insensitive' } }, take: 20 });
    return texto(productos);
  }
);

servidor.tool(
  'resumen_pedidos',
  'Cantidad de pedidos por estado y total vendido (sin cancelados).',
  {},
  async () => {
    const porEstado = await prisma.pedido.groupBy({ by: ['estado'], _count: { _all: true }, _sum: { total: true } });
    const vendido = porEstado.filter((f) => f.estado !== 'CANCELADO').reduce((acc, f) => acc + (f._sum.total ?? 0), 0);
    return texto({ porEstado: porEstado.map((f) => ({ estado: f.estado, pedidos: f._count._all, total: f._sum.total ?? 0 })), totalVendido: vendido });
  }
);

servidor.tool(
  'consultar_pedidos',
  'Últimos pedidos (máximo 20), opcionalmente filtrados por estado.',
  { estado: z.enum(['PENDIENTE', 'PREPARANDO', 'LISTO', 'ENTREGADO', 'CANCELADO']).optional(), limite: z.number().int().min(1).max(20).optional() },
  async ({ estado, limite = 10 }) => {
    const pedidos = await prisma.pedido.findMany({
      where: { estado },
      include: { usuario: { select: { nombre: true } }, items: { include: { producto: { select: { nombre: true } } } } },
      orderBy: { id: 'desc' },
      take: limite,
    });
    return texto(pedidos.map((p) => ({ id: p.id, estado: p.estado, total: p.total, cliente: p.usuario.nombre, items: p.items.map((i) => `${i.cantidad} x ${i.producto.nombre}`) })));
  }
);

await servidor.connect(new StdioServerTransport());
