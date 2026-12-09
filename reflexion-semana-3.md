# Reflexión — Semana 3 (Node.js a fondo)

1. **Parseo manual de URL y método:** sin un framework, cada petición hay que descomponerla a mano (`new URL()`, 
`pathname.split('/')`) y comparar `req.method` con cadenas de texto — Express hace esto con `router.get('/ruta', …)`.
2. **Enrutamiento como cadena de `if`:** cada combinación método+ruta es un bloque `if` secuencial; 
con más recursos esto se vuelve inmanejable rápido, lo cual motiva el cambio a Express en la Semana 4.
3. **Lectura de body por streams:** el cuerpo de la petición llega en fragmentos (`chunks`) vía eventos (`data`, `end`); 
hay que acumularlo y parsearlo manualmente, con su propio manejo de error si el JSON es inválido.
4. **Respuesta manual con códigos HTTP:** `res.writeHead(codigo, headers)` + `res.end(json)` reemplaza lo que en Express es
 `res.status(codigo).json(datos)`.
5. **Validación de negocio sin ayuda:** el Reto 2 (precio negativo → 400, nombre duplicado → 409) se implementó a mano dentro
del mismo archivo; en capas posteriores esto se separa en una función de validación y, luego, en un middleware reutilizable.
