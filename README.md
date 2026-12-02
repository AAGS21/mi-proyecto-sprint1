# Mi Proyecto Sprint 1

Aplicación SaaS base con arquitectura por capas.

**Aplicación desplegada en:** https://mi-proyecto-sprint1.onrender.com

---

## Tecnologías y justificación

- **Node.js + Express**: backend ligero, mismo lenguaje cliente/servidor y API REST sencilla.
- **SQLite (sqlite3)**: base de datos real embebida; persiste sin servidor externo.
- **bcrypt**: hash seguro de contraseñas (nunca en texto plano).
- **express-session + connect-sqlite3**: sesiones con cookie firmada y persistidas.
- **Passport (local + Google OAuth 2.0)**: autenticación local y con proveedor externo.
- **Nodemailer**: envío del correo de confirmación.
- **Vitest + supertest**: tests automatizados de la capa de lógica y de API.
- **Render (free tier)**: despliegue continuo desde GitHub.

---

## Arquitectura (capas)
src/
├── api/ → Capa API (rutas y controladores HTTP)
│ ├── authRoutes.js
│ ├── userRoutes.js
│ └── middleware.js
├── logic/ → Capa de lógica de negocio (reglas, sin HTTP ni BD)
│ ├── userLogic.js
│ ├── passport.js
│ └── emailService.js
├── data/ → Capa de acceso a datos (SQLite)
│ └── userRepo.js
└── server.js → Servidor Express y composición de capas

public/ → Capa de presentación (frontend)
├── index.html → Interfaz (GUI)
├── ui.js → Manipulación del DOM
└── app.js → Cliente HTTP (comunicación con la API)

tests/ → Pruebas unitarias de la capa de lógica
└── userLogic.test.js


**Frontera entre capas:**
- `api/` no tiene reglas de negocio, solo traduce HTTP ↔ lógica.
- `logic/` no conoce HTTP ni la base de datos, solo reglas.
- `data/` solo sabe leer/escribir en SQLite, sin reglas.
- El frontend nunca ejecuta lógica: todo pasa por la API.

---

## Ejecución en local

### Requisitos

- Node.js 20 o superior

### Pasos

```bash
# 1. Clonar el repositorio
git clone https://github.com/AAGS21/mi-proyecto-sprint1.git
cd mi-proyecto-sprint1

# 2. Instalar dependencias
npm install

# 3. Copiar el archivo de variables de entorno
cp .env.example .env
# Editar .env con tus valores (ver sección Variables de entorno)

# 4. Arrancar en modo desarrollo
npm run dev
```

## Notas sobre el despliegue

- Desplegado en **Render (free tier)**.
- El servicio se suspende tras ~15 min de inactividad; la primera petición
  puede tardar 30-50s en responder.
- El almacenamiento del servicio gratuito es efímero: los datos locales pueden perderse al suspender, reiniciar o volver a desplegar el servicio. Usar SQLite no garantiza por sí solo persistencia en ese entorno.
- El administrador inicial se crea al arrancar usando `ADMIN_EMAIL` y
  `ADMIN_PASSWORD`. Las credenciales de prueba se envían con la entrega, no
  se publican en el repositorio.

## Almacenamiento SQLite

En local, sin configurar rutas, usuarios y tickets comparten `data.sqlite` en la raíz del proyecto. Las sesiones se guardan en `sessions.sqlite` en ese mismo directorio. La aplicación crea los directorios que falten antes de abrir las bases.

`DB_PATH` permite indicar otro archivo. Se consulta al inicializar los repositorios, después de cargar las variables de entorno. `SESSION_DB_DIR` permite elegir otro directorio de sesiones; si se deja vacío, utiliza el directorio del archivo principal.

En un proveedor que permita montar un volumen persistente, un ejemplo sería:

```text
DB_PATH=/var/data/data.sqlite
SESSION_DB_DIR=/var/data
```

El volumen debe estar montado realmente en `/var/data`. Estas variables solo indican dónde escribir: no convierten un directorio efímero en persistente. El plan gratuito de Render no admite discos persistentes para el servicio web. Es necesario configurar un volumen compatible o elegir almacenamiento externo; este cambio no configura Render, no cambia el plan y no acredita que el despliegue conserve datos.

Para ejecutar los tests sin utilizar la base local, fija `DB_PATH=:memory:` antes de arrancar Vitest. En PowerShell:

```powershell
$env:DB_PATH = ':memory:'
npm test
```

La prueba de persistencia crea su propio directorio temporal, guarda un usuario y un ticket, cierra las conexiones y comprueba que ambos registros siguen disponibles al reabrir el archivo. Después cierra y elimina únicamente ese directorio.
