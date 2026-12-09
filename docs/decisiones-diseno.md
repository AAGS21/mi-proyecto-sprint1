# Decisiones de Diseño y Arquitectura

Este documento recoge las principales decisiones técnicas adoptadas durante los Sprints 1 y 2, su justificación y las concesiones asumidas.

---

## ADR-01 — Arquitectura estricta en 4 capas

- **Decisión:** Separar el proyecto en Presentación (`public/`), API (`src/api/`), Lógica de negocio (`src/logic/`) y Acceso a datos (`src/data/`).
- **Reglas de frontera:**
  - `public/ui.js` y `public/ticketPresentation.js` gestionan el DOM y los helpers puros de renderizado; toda comunicación HTTP pasa exclusivamente por `public/app.js`.
  - `src/api/` valida autenticación (`requireAuth`, `requireAdmin`) y traduce entre HTTP y `src/logic/`, sin incluir reglas de negocio ni consultas SQL.
  - `src/logic/` concentra las reglas de dominio, validaciones, hashing (`bcrypt`) y autorización por rol/propiedad sin depender de `req`/`res` ni de SQLite directamente.
  - `src/data/` encapsula las consultas parametrizadas SQLite y la resolución de rutas de almacenamiento (`storagePaths.js`).
- **Motivo:** Permite probar toda la capa de lógica con Vitest sin levantar servidor HTTP, y facilita sustituir SQLite por otro motor (como PostgreSQL) tocando únicamente `src/data/`.

---

## ADR-02 — Autorización obligatoria en servidor y coherencia visual en interfaz

- **Decisión:** Todas las comprobaciones de sesión (`401`) y permisos (`403`) se aplican en el servidor (`src/api/middleware.js`, `src/logic/userLogic.js`, `src/logic/ticketLogic.js`). La capa de presentación (`public/ticketPresentation.js`) oculta acciones no permitidas (como el botón «Resolver» para usuarios no administradores) únicamente por usabilidad.
- **Motivo:** Evitar que la seguridad dependa del cliente, garantizando que cualquier llamada directa a la API respete los permisos del rol.

---

## ADR-03 — Privacidad del token de confirmación de cuenta

- **Decisión:** El `confirmToken` se genera con `crypto.randomBytes(32)`, se almacena en la tabla `users` y se entrega únicamente a través de `emailService.sendConfirmationEmail`. Ningún endpoint (`POST /api/auth/register`, `POST /api/users`) incluye el token en la respuesta JSON ni expone detalles internos del proveedor SMTP ante errores (devuelve `500` genérico).
- **Motivo:** Impedir que un atacante o cliente que inspeccione la respuesta HTTP confirme una cuenta sin controlar el correo registrado (Issue #6 / PR #12).

---

## ADR-04 — Almacenamiento SQLite configurable y transparencia en Render Free Tier

- **Decisión:** Mantener SQLite en `src/data/` pero resolver dinámicamente `DB_PATH` al llamar a `init()` y hacer configurable el directorio de sesiones mediante `SESSION_DB_DIR` (`src/data/storagePaths.js`, PR #13).
- **Limitación conocida (Issue #5):** El plan gratuito de Render utiliza almacenamiento efímero, por lo que SQLite no conserva datos tras suspensiones o redeploys. Configurar un volumen persistente o migrar `src/data/` a PostgreSQL queda registrado como evolución abierta en el Issue #5.

---

## ADR-05 — Aislamiento automático de la base de datos en pruebas (Vitest)

- **Decisión:** Configurar `vitest.config.js` con `setupFiles: ['./tests/setup.js']` para establecer `process.env.DB_PATH = ':memory:'` antes de importar cualquier módulo de prueba, complementado con `tests/databaseIsolation.test.js` y exclusiones `*.sqlite*` en `.gitignore` (Issue #10 / PR #11).
- **Motivo:** En ES Modules, los `import` se evalúan antes del cuerpo del archivo de test; fijar `DB_PATH` en `setupFiles` evita que `npm test` abra o vacíe la base de datos local `data.sqlite`.

---

## ADR-06 — Integración Continua (CI) y flujo GitHub Flow

- **Decisión:** Ejecutar `npm test` automáticamente en GitHub Actions (`.github/workflows/ci.yml`) sobre cada `push` a `main` y cada `pull_request` hacia `main`. Todo cambio se desarrolla en ramas dedicadas (`feat/*`, `fix/*`, `docs/*`) e integra mediante Pull Request revisado con CI en verde.
