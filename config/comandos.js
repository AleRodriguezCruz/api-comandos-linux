// ============================================================
// CONFIGURACIÓN DE COMANDOS PERMITIDOS
// Solo los comandos listados aquí pueden ser ejecutados.
// Esto previene la ejecución de comandos arbitrarios (Command Injection).
// ============================================================

const COMANDOS_PERMITIDOS = {
  // Muestra cuánto tiempo lleva encendido el sistema
  uptime: {
    binario: 'uptime',
    descripcion: 'Tiempo que lleva el servidor en funcionamiento',
    parametrosPermitidos: [], // no acepta parámetros
  },

  // Muestra el uso de memoria RAM
  free: {
    binario: 'free',
    descripcion: 'Uso de memoria RAM y swap',
    parametrosPermitidos: ['-h', '-m', '-g'], // solo flags seguros
  },

  // Muestra el uso del disco
  df: {
    binario: 'df',
    descripcion: 'Uso del espacio en disco',
    parametrosPermitidos: ['-h', '-T'],
  },

  // Muestra los procesos en ejecución
  ps: {
    binario: 'ps',
    descripcion: 'Procesos activos en el sistema',
    parametrosPermitidos: ['aux', '-ef'],
  },

  // Muestra quién está conectado al sistema
  who: {
    binario: 'who',
    descripcion: 'Usuarios conectados al sistema',
    parametrosPermitidos: [],
  },

  // Muestra la fecha y hora actual del servidor
  date: {
    binario: 'date',
    descripcion: 'Fecha y hora actual del servidor',
    parametrosPermitidos: [],
  },

  // Muestra información del sistema operativo
  uname: {
    binario: 'uname',
    descripcion: 'Información del sistema operativo',
    parametrosPermitidos: ['-a', '-r', '-m'],
  },
};

module.exports = COMANDOS_PERMITIDOS;
