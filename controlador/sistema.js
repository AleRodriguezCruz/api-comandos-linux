const { spawn } = require('child_process');
const TIEMPO_LIMITE_MS = 5000;

function ejecutarComando(req, res) {
  const { binario, nombre, parametros } = req.comandoValidado;
  const usuarioSolicitante = req.usuarioAutenticado;
  const marcaTiempoInicio = Date.now();
  let respondido = false;

  const proceso = spawn(binario, parametros, {
    shell: false,
  });

  let salidaEstandar = '';
  let salidaError = '';

  proceso.stdout.on('data', (datos) => {
    salidaEstandar += datos.toString();
  });

  proceso.stderr.on('data', (datos) => {
    salidaError += datos.toString();
  });

  proceso.on('error', (error) => {
    if (!respondido) {
      respondido = true;
      return res.status(500).json({
        exito: false,
        mensaje: 'Error al ejecutar el comando.',
        error: error.message,
      });
    }
  });

  proceso.on('close', (codigoSalida) => {
    if (!respondido) {
      respondido = true;
      const tiempoEjecucionMs = Date.now() - marcaTiempoInicio;
      return res.status(200).json({
        exito: codigoSalida === 0,
        comando: nombre,
        parametros,
        usuario: usuarioSolicitante,
        codigoSalida,
        salida: salidaEstandar.trim(),
        error: salidaError.trim() || null,
        tiempoEjecucionMs,
        fecha: new Date().toISOString(),
      });
    }
  });

  setTimeout(() => {
    if (!respondido && !proceso.killed) {
      respondido = true;
      proceso.kill('SIGTERM');
      return res.status(408).json({
        exito: false,
        mensaje: `El comando excedió el tiempo límite de ${TIEMPO_LIMITE_MS / 1000} segundos.`,
      });
    }
  }, TIEMPO_LIMITE_MS);
}

function listarComandos(req, res) {
  const COMANDOS_PERMITIDOS = require('../config/comandos');
  const lista = Object.entries(COMANDOS_PERMITIDOS).map(([nombre, config]) => ({
    comando: nombre,
    descripcion: config.descripcion,
    parametrosPermitidos: config.parametrosPermitidos,
  }));
  return res.status(200).json({
    exito: true,
    total: lista.length,
    comandos: lista,
  });
}

module.exports = { ejecutarComando, listarComandos };