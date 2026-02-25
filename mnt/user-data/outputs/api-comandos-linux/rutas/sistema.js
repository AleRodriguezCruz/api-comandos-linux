// ============================================================
// RUTAS DEL MÓDULO SISTEMA
// Define los endpoints disponibles para la API.
// Aplica los middlewares de autenticación y validación
// antes de llegar al controlador.
// ============================================================

const express = require('express');
const router = express.Router();

// Middlewares de seguridad
const { autenticar } = require('../middlewares/autenticacion');
const { validarComando } = require('../middlewares/validacion');

// Controladores con la lógica de negocio
const { ejecutarComando, listarComandos } = require('../controladores/sistema');

// GET /system/comandos
// Muestra todos los comandos disponibles (sin autenticación)
router.get('/comandos', listarComandos);

// POST /system/execute
// Ejecuta un comando del sistema Linux de forma segura.
// Flujo: autenticar → validarComando → ejecutarComando
router.post('/execute', autenticar, validarComando, ejecutarComando);

module.exports = router;
