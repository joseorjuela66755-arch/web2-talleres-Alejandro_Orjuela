import http from 'node:http';

http.createServer((req, res) => {
  if (req.url === '/pesado') {
    // Cálculo de CPU: NO se puede delegar, corre en el único hilo de JS
    let suma = 0;
    for (let i = 0; i < 5_000_000_000; i++) suma += i;
    res.end('listo ' + suma);
  } else {
    res.end('rápido');
  }
}).listen(3000, () => console.log('http://localhost:3000'));