# Mi Proyecto SaaS — Gestión de Usuarios y Tickets IT

Aplicación SaaS con arquitectura estricta por capas (Sprints 1 y 2).

**Aplicación desplegada en:** https://mi-proyecto-sprint1.onrender.com

---

## Tecnologías y justificación

- **Node.js + Express**: backend ligero, mismo lenguaje cliente/servidor y API REST sencilla.
- **SQLite (sqlite3)**: base de datos relacional real embebida; persiste en disco sin servidor externo.
- **bcrypt**: función de hash segura e irreversible para contraseñas (nunca en texto plano).
- **express-session + connect-sqlite3**: sesiones con cookie `httpOnly` firmada y persistidas en SQLite.
- **Passport (local + Google OAuth 2.0)**: autenticación local y delegada con proveedor externo.
- **Nodemailer**: envío transaccional del enlace de confirmación de cuenta por correo.
- **Vitest + supertest**: ejecución automatizada de pruebas unitarias sobre la capa de lógica.
- **Render (free tier) + GitHub Actions**: integración continua (CI) y despliegue continuo (CD) desde GitHub.

---

## Arquitectura por capas

```text
src/
├── api/                  → Capa API (rutas, middlewares y traducción HTTP ↔ lógica)
│   ├── authRoutes.js
│   ├── userRoutes.js
│   ├── ticketRoutes.js
│   └── middleware.js
├── logic/                → Capa de lógica de negocio (reglas y permisos, sin HTTP ni SQL)
│   ├── userLogic.js
│   ├── ticketLogic.js
│   ├── passport.js
│   └── emailService.js
├── data/                 → Capa de acceso a datos (consultas SQLite, sin reglas de negocio)
│   ├── storagePaths.js
│   ├── userRepo.js
│   └── ticketRepo.js
└── server.js             → Servidor Express y composición de capas

public/                   → Capa de presentación (frontend servido desde el mismo origen)
├── index.html            → Interfaz gráfica (GUI por vistas)
├── ui.js                 → Manipulación del DOM y eventos
├── ticketPresentation.js → Helpers puros de renderizado de tickets
└── app.js                → Cliente HTTP (fetch centralizado hacia la API)

tests/                    → Pruebas automatizadas (lógica, API, presentación y persistencia)
├── setup.js
├── databaseIsolation.test.js
├── userLogic.test.js
├── userRoutes.test.js
├── ticketLogic.test.js
├── ticketPresentation.test.js
├── storagePaths.test.js
└── storagePersistence.test.js
```

### Frontera entre capas

- `src/api/` no contiene reglas de negocio: valida sesión (`401`) y traduce entre HTTP y `src/logic/`.
- `src/logic/` no conoce `req`/`res` ni SQL: aplica validaciones de dominio, hashes y permisos (`403`).
- `src/data/` solo ejecuta consultas parametrizadas contra SQLite y resuelve las rutas de almacenamiento.
- `public/ui.js` nunca se comunica directamente con la base de datos ni ejecuta lógica de negocio; usa `public/app.js` para hablar exclusivamente con la API.

---

## Ejecución en local y pruebas

### Requisitos

- Node.js 20 o superior

### Pasos para arrancar el proyecto

```bash
# 1. Clonar el repositorio
git clone https://github.com/AAGS21/mi-proyecto-sprint1.git
cd mi-proyecto-sprint1

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env
# Edita .env con tus valores locales

# 4. Arrancar el servidor en modo desarrollo
npm run dev
```

### Cómo ejecutar las pruebas automatizadas

Todas las pruebas automatizadas (lógica, rutas, presentación y aislamiento de base de datos) se ejecutan con un único comando usando SQLite en memoria (`vitest.config.js` + `tests/setup.js`):

```bash
npm test
```

---

## Variables de entorno necesarias

Definidas en `.env.example` (sin valores secretos en el repositorio):

- `PORT`: Puerto del servidor Express (por defecto `3000`).
- `NODE_ENV`: Entorno de ejecución (`development` / `production`).
- `APP_URL`: URL base de la aplicación para enlaces de confirmación y callback OAuth.
- `DB_PATH`: Ruta opcional del archivo SQLite (por defecto `data.sqlite` en la raíz del proyecto; `:memory:` en tests).
- `SESSION_DB_DIR`: Directorio opcional para `sessions.sqlite` (por defecto, el mismo directorio que `DB_PATH`).
- `SESSION_SECRET`: Clave secreta para firmar la cookie de sesión.
- `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`: Credenciales OAuth 2.0 de Google Cloud.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`: Configuración SMTP para Nodemailer.
- `ADMIN_EMAIL` y `ADMIN_PASSWORD`: Credenciales para crear y promover al administrador inicial al arrancar.

---

## Notas sobre el despliegue y acceso de administrador

- Desplegado automáticamente en **Render (free tier)** al integrar cambios en `main`.
- El servicio gratuito se suspende tras ~15 min de inactividad; la primera petición puede tardar 30–50 s.
- El almacenamiento del servicio gratuito es efímero: los datos locales pueden perderse al suspender, reiniciar o volver a desplegar el servicio. Usar SQLite no garantiza por sí solo persistencia en ese entorno.
- El administrador inicial se crea automáticamente al iniciar el servidor a partir de las variables de entorno `ADMIN_EMAIL` y `ADMIN_PASSWORD`. Las credenciales de prueba se adjuntan en la entrega privada, nunca en el repositorio.

---

## Almacenamiento SQLite

En local, sin configurar rutas, usuarios y tickets comparten `data.sqlite` en la raíz del proyecto. Las sesiones se guardan en `sessions.sqlite` en ese mismo directorio. La aplicación crea los directorios que falten antes de abrir las bases.

`DB_PATH` permite indicar otro archivo. Se consulta al inicializar los repositorios, después de cargar las variables de entorno. `SESSION_DB_DIR` permite elegir otro directorio de sesiones; si se deja vacío, utiliza el directorio del archivo principal.

En un proveedor que permita montar un volumen persistente, un ejemplo sería:

```text
DB_PATH=/var/data/data.sqlite
SESSION_DB_DIR=/var/data
```

El volumen debe estar montado realmente en `/var/data`. Estas variables solo indican dónde escribir: no convierten un directorio efímero en persistente. El plan gratuito de Render no admite discos persistentes para el servicio web. Es necesario configurar un volumen compatible o elegir almacenamiento externo; este cambio no configura Render, no cambia el plan y no acredita que el despliegue conserve datos.

La prueba de persistencia (`tests/storagePersistence.test.js`) crea su propio directorio temporal, guarda un usuario y un ticket, cierra las conexiones y comprueba que ambos registros siguen disponibles al reabrir el archivo. Después cierra y elimina únicamente ese directorio.

---

## Documentación adicional (`docs/`)

- [Requisitos Funcionales (RF)](docs/requisitos-funcionales.md): listado completo de requisitos (Sprints 1 y 2) y trazabilidad con endpoints, lógica y tests.
- [Decisiones de Diseño y Arquitectura](docs/decisiones-diseno.md): ADRs sobre separación de capas, seguridad, almacenamiento SQLite, aislamiento de pruebas y CI.

