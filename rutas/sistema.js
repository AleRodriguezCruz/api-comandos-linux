const express = require('express');
const router = express.Router();
const { autenticar } = require('../autenticacion');
const { validarComando } = require('../validacion');
const { ejecutarComando, listarComandos } = require('../controlador/sistema');

router.get('/commands', listarComandos);
router.post('/execute', autenticar, validarComando, ejecutarComando);

module.exports = router;