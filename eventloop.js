// eventloop.js — demuestra que Node no espera
console.log('1. Tomo el pedido de la mesa 1');

// setTimeout simula una operación de I/O (la "cocina")
setTimeout(() => {
  console.log('3. La cocina terminó: llevo el plato a la mesa 1');
}, 2000);

console.log('2. Mientras tanto, atiendo la mesa 2');

// Salida:
// 1. Tomo el pedido de la mesa 1
// 2. Mientras tanto, atiendo la mesa 2
// (dos segundos después)
// 3. La cocina terminó: llevo el plato a la mesa 1