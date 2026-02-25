# 🔒 API Segura — Ejecución Controlada de Comandos Linux

> API REST que permite ejecutar comandos Linux **autorizados** en un servidor, con autenticación de usuarios reales del sistema operativo y múltiples capas de seguridad.

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green?logo=node.js)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-4.18-black?logo=express)](https://expressjs.com)
[![License](https://img.shields.io/badge/Licencia-MIT-blue)](LICENSE)
[![GitHub](https://img.shields.io/badge/GitHub-AleRodriguezCruz-181717?logo=github)](https://github.com/AleRodriguezCruz/api-comandos-linux)

---

## 📋 Tabla de Contenidos

- [¿Qué hace esta API?](#-qué-hace-esta-api)
- [Arquitectura de Seguridad](#-arquitectura-de-seguridad)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Instalación](#-instalación)
- [Endpoints](#-endpoints)
- [Comandos Disponibles](#-comandos-disponibles)
- [Ejemplos en Postman](#-ejemplos-en-postman)
- [Medidas de Seguridad](#-medidas-de-seguridad)

---

## ¿Qué hace esta API?

Permite ejecutar comandos Linux predefinidos en un servidor de forma **segura y controlada**, devolviendo los resultados en formato JSON. Solo usuarios Linux reales del sistema pueden autenticarse y ejecutar comandos.

```
Usuario → Basic Auth → Whitelist de comandos → execFile (sin shell) → Respuesta JSON
```

---

## 🏗️ Arquitectura de Seguridad

```
┌─────────────────────────────────────────────┐
│                  REQUEST                    │
└──────────────────────┬──────────────────────┘
                       │
           ┌───────────▼───────────┐
           │   Basic Auth          │  ← Verifica usuario Linux real
           │   (usuario del SO)    │
           └───────────┬───────────┘
                       │
           ┌───────────▼───────────┐
           │   Whitelist           │  ← Solo comandos autorizados
           │   de Comandos         │
           └───────────┬───────────┘
                       │
           ┌───────────▼───────────┐
           │   Validación de       │  ← Regex por parámetro
           │   Parámetros          │
           └───────────┬───────────┘
                       │
           ┌───────────▼───────────┐
           │   spawn() sin shell   │  ← Elimina Command Injection
           └───────────┬───────────┘
                       │
           ┌───────────▼───────────┐
           │   Respuesta JSON      │
           └───────────────────────┘
```

---

## 📁 Estructura del Proyecto

```
api-comandos-linux/
├── app.js                    # Punto de entrada principal
├── autenticacion.js          # Middleware Basic Auth con usuarios Linux
├── validacion.js             # Middleware validación de comandos y parámetros
├── config/
│   └── comandos.js           # Whitelist de comandos autorizados
├── controlador/
│   └── sistema.js            # Lógica de ejecución segura con spawn()
├── rutas/
│   └── sistema.js            # Definición de rutas Express
├── .env.example              # Plantilla de variables de entorno
├── .gitignore
└── README.md
```

---

## 🚀 Instalación

### Requisitos
- Node.js 18+
- Linux (Ubuntu/Debian)
- Usuario Linux con privilegios limitados

### Pasos

```bash
# 1. Clonar el repositorio
git clone https://github.com/AleRodriguezCruz/api-comandos-linux.git
cd api-comandos-linux

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env

# 4. Iniciar la API
node app.js
```

La API estará disponible en `http://localhost:3000`

---

## 📡 Endpoints

### `GET /system/commands`
Lista todos los comandos disponibles. No requiere autenticación.

**Respuesta:**
```json
{
  "exito": true,
  "total": 7,
  "comandos": [
    {
      "comando": "uptime",
      "descripcion": "Tiempo que lleva el servidor en funcionamiento",
      "parametrosPermitidos": []
    }
  ]
}
```

---

### `POST /system/execute` 🔒
Ejecuta un comando autorizado en el servidor.

**Headers:**
```
Authorization: Basic base64(usuario:contraseña)
Content-Type:  application/json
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
  "usuario": "pako",
  "codigoSalida": 0,
  "salida": " 10:34:01 up 5 days, 2:15, 1 user, load average: 0.12",
  "error": null,
  "tiempoEjecucionMs": 42,
  "fecha": "2026-02-25T10:34:01.000Z"
}
```

---

## ✅ Comandos Disponibles

| Comando | Parámetros permitidos | Descripción |
|---------|----------------------|-------------|
| `uptime` | ninguno | Tiempo de actividad del servidor |
| `free` | `-h` `-m` `-g` | Uso de memoria RAM y swap |
| `df` | `-h` `-T` | Espacio en disco |
| `ps` | `aux` `-ef` | Procesos activos |
| `who` | ninguno | Usuarios conectados |
| `date` | ninguno | Fecha y hora del servidor |
| `uname` | `-a` `-r` `-m` | Información del sistema operativo |

---

## 🧪 Ejemplos en Postman

### 1️⃣ Ver comandos disponibles
```
GET http://192.168.0.115:3000/system/commands
```

### 2️⃣ Ejecutar comando con autenticación
```
POST http://192.168.0.115:3000/system/execute
Authorization: Basic Auth → usuario: pako
Body: { "command": "uptime", "params": [] }
```

### 3️⃣ Sin autenticación (error esperado)
```
POST http://192.168.0.115:3000/system/execute
Sin header Authorization
→ 401 Unauthorized
```

### 4️⃣ Comando no permitido (error esperado)
```
POST http://192.168.0.115:3000/system/execute
Body: { "command": "rm", "params": [] }
→ 403 Forbidden
```

---

## 🛡️ Medidas de Seguridad

| Amenaza | Solución implementada |
|---------|----------------------|
| **Command Injection** | `spawn()` con `shell: false` — nunca se invoca un shell |
| **Comandos arbitrarios** | Whitelist estricta en `config/comandos.js` |
| **Parámetros maliciosos** | Validación con regex y lista de valores permitidos |
| **Acceso no autorizado** | HTTP Basic Auth verificado contra usuarios reales de Linux |
| **Caracteres peligrosos** | Regex que detecta `;`, `|`, `&`, `$`, `` ` ``, `>`, `<` |
| **Procesos colgados** | Timeout de 5 segundos con `SIGTERM` automático |
| **Privilegios excesivos** | El proceso corre bajo usuario Linux con permisos limitados |

---

## 👤 Autora

**Alejandra Rodríguez Cruz**  y ** Flor MAyon Cisneros**
[GitHub](https://github.com/AleRodriguezCruz/api-comandos-linux)