// ============================================================
// MIDDLEWARE DE AUTENTICACIÓN
// Verifica que el usuario esté autenticado antes de ejecutar
// cualquier comando. Usa autenticación básica (Basic Auth)
// validando contra los usuarios del sistema Linux mediante PAM.
// ============================================================
const { execSync } = require('child_process');

/**
 * Valida las credenciales del usuario.
 * EN WINDOWS (desarrollo): valida contra lista hardcodeada.
 * EN LINUX (producción): valida contra usuarios reales del sistema.
 *
 * @param {string} nombreUsuario - Nombre del usuario
 * @param {string} contrasena - Contraseña del usuario
 * @returns {boolean} true si las credenciales son válidas
 */
function validarUsuarioLinux(nombreUsuario, contrasena) {
  // ── MODO WINDOWS (pruebas locales) ──────────────────────────
  // Eliminar este bloque cuando se despliegue en el servidor Linux
  if (process.platform === 'win32') {
    const usuarios = {
      'pako': 'pako1981',
      'ada':  'lovelace2115',
    };
    return usuarios[nombreUsuario] === contrasena;
  }

  // ── MODO LINUX (producción) ─────────────────────────────────
  // Usa `su` para verificar credenciales reales del sistema Linux.
  // Si las credenciales son incorrectas, el comando lanza un error.
  try {
    execSync(
      `echo '${contrasena}' | su -s /bin/bash -c 'exit 0' ${nombreUsuario}`,
      { stdio: 'pipe' }
    );
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Middleware de autenticación HTTP Basic.
 * Extrae usuario y contraseña del header Authorization y los valida.
 */
function autenticar(req, res, siguiente) {
  // El header tiene formato: "Basic base64(usuario:contrasena)"
  const encabezadoAuth = req.headers['authorization'];

  if (!encabezadoAuth || !encabezadoAuth.startsWith('Basic ')) {
    return res.status(401).json({
      exito: false,
      mensaje: 'Se requiere autenticación. Usa HTTP Basic Auth.',
    });
  }

  // Decodificar las credenciales desde Base64
  const base64Credenciales = encabezadoAuth.split(' ')[1];
  const credenciales = Buffer.from(base64Credenciales, 'base64').toString('utf-8');
  const [nombreUsuario, ...restContrasena] = credenciales.split(':');
  const contrasena = restContrasena.join(':'); // por si la contraseña tiene ":"

  // Validar que los campos no estén vacíos
  if (!nombreUsuario || !contrasena) {
    return res.status(401).json({
      exito: false,
      mensaje: 'Credenciales incompletas.',
    });
  }

  // Validar las credenciales
  const esValido = validarUsuarioLinux(nombreUsuario, contrasena);

  if (!esValido) {
    return res.status(403).json({
      exito: false,
      mensaje: 'Credenciales inválidas o usuario no autorizado.',
    });
  }

  // Guardar el nombre de usuario en la petición para uso posterior
  req.usuarioAutenticado = nombreUsuario;

  // Pasar al siguiente middleware o controlador
  siguiente();
}

module.exports = { autenticar };