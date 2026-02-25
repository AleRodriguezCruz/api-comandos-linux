# 🔐 API Segura para Ejecución Controlada de Comandos Linux

API REST desarrollada en Node.js que permite ejecutar comandos Linux predefinidos de forma segura, implementando múltiples capas de seguridad para prevenir Command Injection, acceso no autorizado y ejecución de código arbitrario.

---

## 📋 Tabla de Contenidos

- [Características de Seguridad](#-características-de-seguridad)
- [Requisitos](#-requisitos)
- [Instalación](#-instalación)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Uso de la API](#-uso-de-la-api)
- [Comandos Disponibles](#-comandos-disponibles)
- [Ejemplos](#-ejemplos)
- [Agregar Nuevos Comandos](#-agregar-nuevos-comandos)

---

## 🛡️ Características de Seguridad

| Medida | Descripción |
|--------|-------------|
| **Lista blanca de comandos** | Solo se pueden ejecutar comandos previamente autorizados en `config/comandos.js` |
| **Validación de parámetros** | Cada comando define exactamente qué flags acepta |
| **`spawn` en lugar de `exec`** | No se usa un shell intermedio, eliminando el riesgo de inyección |
| **Detección de caracteres peligrosos** | Se rechazan parámetros con `;`, `|`, `&`, `$`, etc. |
| **Autenticación Linux** | Se valida con las credenciales reales del usuario del sistema operativo |
| **Principio de menor privilegio** | El servidor opera con un usuario Linux con permisos limitados |
| **Timeout de ejecución** | Los procesos se cancelan si superan 5 segundos |

---

## ⚙️ Requisitos

- Node.js v18 o superior
- Sistema operativo Linux
- Usuario Linux con permisos limitados (ya existente en el servidor)
- npm

---

## 🚀 Instalación

```bash
# 1. Clonar el repositorio
git clone https://github.com/tu-usuario/api-comandos-linux.git
cd api-comandos-linux

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env

# 4. Iniciar la API
npm start
```

> Para desarrollo con recarga automática:
> ```bash
> npm run dev
> ```

---

## 📁 Estructura del Proyecto

```
api-comandos-linux/
├── app.js                        # Punto de entrada principal
├── package.json
├── .env.example                  # Variables de entorno de ejemplo
├── .gitignore
├── config/
│   └── comandos.js               # Lista blanca de comandos autorizados
├── middlewares/
│   ├── autenticacion.js          # Validación de usuario Linux
│   └── validacion.js             # Validación del comando y parámetros
├── controladores/
│   └── sistema.js                # Lógica de ejecución segura
└── rutas/
    └── sistema.js                # Definición de endpoints
```

---

## 📡 Uso de la API

### Autenticación

La API usa **HTTP Basic Authentication** con las credenciales de un usuario Linux existente en el servidor.

```
Authorization: Basic base64(usuario:contraseña)
```

### Endpoints

#### `GET /system/comandos`
Devuelve la lista de comandos disponibles. No requiere autenticación.

#### `POST /system/execute`
Ejecuta un comando autorizado del sistema.

**Headers requeridos:**
```
Authorization: Basic <credenciales_en_base64>
Content-Type: application/json
```

**Body:**
```json
{
  "command": "uptime",
  "params": []
}
```

**Respuesta exitosa:**
```json
{
  "exito": true,
  "comando": "uptime",
  "parametros": [],
  "usuario": "operador",
  "codigoSalida": 0,
  "salida": " 10:45:32 up 3 days,  2:13,  1 user,  load average: 0.15, 0.10, 0.09",
  "error": null,
  "tiempoEjecucionMs": 42,
  "fecha": "2026-02-25T10:45:32.000Z"
}
```

---

## 📋 Comandos Disponibles

| Comando | Descripción | Parámetros permitidos |
|---------|-------------|----------------------|
| `uptime` | Tiempo en funcionamiento del servidor | ninguno |
| `free` | Uso de memoria RAM y swap | `-h`, `-m`, `-g` |
| `df` | Uso del espacio en disco | `-h`, `-T` |
| `ps` | Procesos activos | `aux`, `-ef` |
| `who` | Usuarios conectados | ninguno |
| `date` | Fecha y hora actual | ninguno |
| `uname` | Información del sistema operativo | `-a`, `-r`, `-m` |

---

## 💡 Ejemplos

### Ver uptime del servidor

```bash
curl -X POST http://localhost:3000/system/execute \
  -H "Authorization: Basic $(echo -n 'usuario:contraseña' | base64)" \
  -H "Content-Type: application/json" \
  -d '{"command": "uptime", "params": []}'
```

### Ver uso de memoria en formato legible

```bash
curl -X POST http://localhost:3000/system/execute \
  -H "Authorization: Basic $(echo -n 'usuario:contraseña' | base64)" \
  -H "Content-Type: application/json" \
  -d '{"command": "free", "params": ["-h"]}'
```

### Listar comandos disponibles

```bash
curl http://localhost:3000/system/comandos
```

### Ejemplo con rm (rechazado por seguridad)

```bash
curl -X POST http://localhost:3000/system/execute \
  -H "Authorization: Basic $(echo -n 'usuario:contraseña' | base64)" \
  -H "Content-Type: application/json" \
  -d '{"command": "rm", "params": ["-rf", "/"]}'

# Respuesta:
# {
#   "exito": false,
#   "mensaje": "El comando \"rm\" no está permitido.",
#   "comandosDisponibles": ["uptime", "free", "df", "ps", "who", "date", "uname"]
# }
```

---

## ➕ Agregar Nuevos Comandos

Edita el archivo `config/comandos.js` y agrega una nueva entrada:

```js
hostname: {
  binario: 'hostname',
  descripcion: 'Nombre del servidor',
  parametrosPermitidos: ['-f', '-i'],
},
```

> ⚠️ **Importante:** Solo agrega comandos que sean completamente seguros de exponer. Nunca agregues comandos que modifiquen archivos, instalen software o cambien configuraciones del sistema.

---

## 🔒 Consideraciones de Seguridad en Producción

- Ejecutar el servidor con un usuario Linux de bajos privilegios (sin `sudo`)
- Usar HTTPS con un certificado SSL válido
- Considerar agregar rate limiting para evitar ataques de fuerza bruta
- Revisar periódicamente los logs para detectar intentos de acceso no autorizado
- Mantener Node.js y las dependencias actualizadas

---

## 📄 Licencia

MIT
