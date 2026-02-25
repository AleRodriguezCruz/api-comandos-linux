// ============================================================
// MIDDLEWARE DE VALIDACIÓN DE COMANDOS
// Verifica que el comando solicitado esté en la lista blanca
// y que los parámetros enviados sean seguros y permitidos.
// Previene ataques de Command Injection.
// ============================================================

const COMANDOS_PERMITIDOS = require('./config/comandos');

/**
 * Patrón regex para detectar caracteres peligrosos en los parámetros.
 * Caracteres como ;, |, &, $, `, >, <, etc. se usan para encadenar
 * o redirigir comandos y son potencialmente peligrosos.
 */
const PATRON_CARACTERES_PELIGROSOS = /[;&|`$<>()\\\n\r]/;

/**
 * Middleware que valida el comando y sus parámetros antes de ejecutar.
 */
function validarComando(req, res, siguiente) {
  const { command: comando, params: parametros = [] } = req.body;

  // Verificar que se envió el campo "command"
  if (!comando) {
    return res.status(400).json({
      exito: false,
      mensaje: 'El campo "command" es obligatorio.',
    });
  }

  // Verificar que el comando esté en la lista blanca
  if (!COMANDOS_PERMITIDOS[comando]) {
    return res.status(403).json({
      exito: false,
      mensaje: `El comando "${comando}" no está permitido.`,
      comandosDisponibles: Object.keys(COMANDOS_PERMITIDOS),
    });
  }

  const configuracionComando = COMANDOS_PERMITIDOS[comando];

  // Verificar que "params" sea un array
  if (!Array.isArray(parametros)) {
    return res.status(400).json({
      exito: false,
      mensaje: 'El campo "params" debe ser un array.',
    });
  }

  // Validar cada parámetro enviado
  for (const parametro of parametros) {
    // Verificar que el parámetro sea una cadena de texto
    if (typeof parametro !== 'string') {
      return res.status(400).json({
        exito: false,
        mensaje: 'Todos los parámetros deben ser cadenas de texto.',
      });
    }

    // Detectar caracteres peligrosos que podrían inyectar comandos
    if (PATRON_CARACTERES_PELIGROSOS.test(parametro)) {
      return res.status(400).json({
        exito: false,
        mensaje: `El parámetro "${parametro}" contiene caracteres no permitidos.`,
      });
    }

    // Verificar que el parámetro esté en la lista de parámetros permitidos para este comando
    if (
      configuracionComando.parametrosPermitidos.length > 0 &&
      !configuracionComando.parametrosPermitidos.includes(parametro)
    ) {
      return res.status(403).json({
        exito: false,
        mensaje: `El parámetro "${parametro}" no está permitido para el comando "${comando}".`,
        parametrosPermitidos: configuracionComando.parametrosPermitidos,
      });
    }
  }

  // Si el comando no acepta parámetros, verificar que no se enviaron
  if (configuracionComando.parametrosPermitidos.length === 0 && parametros.length > 0) {
    return res.status(400).json({
      exito: false,
      mensaje: `El comando "${comando}" no acepta parámetros.`,
    });
  }

  // Guardar en la petición el comando validado para usarlo en el controlador
  req.comandoValidado = {
    binario: configuracionComando.binario,
    nombre: comando,
    parametros,
  };

  siguiente();
}

module.exports = { validarComando };
