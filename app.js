// ============================================================
// PUNTO DE ENTRADA PRINCIPAL DE LA APLICACIÓN
// Inicializa Express y carga todas las rutas y middlewares
// ============================================================

const express = require('express');
const app = express();

// Importar rutas
const rutasSistema = require('./rutas/sistema');

// Middleware para leer JSON en el body de las peticiones
app.use(express.json());

// Registrar las rutas del sistema bajo el prefijo /system
app.use('/system', rutasSistema);

// Puerto donde correrá la API (usa variable de entorno o 3000 por defecto)
const PUERTO = process.env.PUERTO || 3000;

app.listen(PUERTO, () => {
  console.log(`✅ API corriendo en http://localhost:${PUERTO}`);
});

module.exports = app;
