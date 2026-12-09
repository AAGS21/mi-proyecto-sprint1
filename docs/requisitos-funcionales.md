# Requisitos Funcionales (RF)

Este documento recoge la especificación de requisitos funcionales de la aplicación SaaS **Gestión de Usuarios y Tickets IT** (Sprints 1 y 2) y su trazabilidad con la arquitectura por capas y las pruebas automatizadas.

## Módulo 1 — Autenticación y Gestión de Usuarios (Sprint 1)

| ID | Requisito Funcional | Roles | Endpoint(s) API | Capa Lógica | Tests | Estado |
|---|---|---|---|---|---|---|
| **RF-01** | Registro de usuario con email, nombre y contraseña (mín. 6 caracteres, hash con `bcrypt`, email único). | Público | `POST /api/auth/register`, `POST /api/users` | `userLogic.registerUser` | `tests/userLogic.test.js`, `tests/userRoutes.test.js` | ✅ Implementado |
| **RF-02** | Confirmación de cuenta mediante token aleatorio de un solo uso enviado por correo (nunca expuesto en la respuesta HTTP) y opción de reenvío desde la pantalla de acceso. | Público | `GET /api/auth/confirm/:token`, `POST /api/auth/resend-confirmation` | `userLogic.confirmAccount`, `userLogic.prepareConfirmationResend`, `emailService.sendConfirmationEmail` | `tests/userLogic.test.js`, `tests/userRoutes.test.js`, `tests/authRoutes.test.js`, `tests/emailService.test.js` | ✅ Implementado |
| **RF-03** | Inicio y cierre de sesión con correo y contraseña (solo cuentas confirmadas y no eliminadas) mediante cookie de sesión `httpOnly`. | Usuario / Admin | `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` | `userLogic.loginUser`, `passport.js` | `tests/userLogic.test.js` | ✅ Implementado |
| **RF-04** | Autenticación federada con Google OAuth 2.0 (creación automática de cuenta confirmada si no existe). | Público | `GET /api/auth/google`, `GET /api/auth/google/callback` | `userLogic.upsertOAuthUser`, `passport.js` | Manual / configuración OAuth | ✅ Implementado |
| **RF-05** | Listado de usuarios activos y consulta de estado activo de un usuario concreto. | Admin | `GET /api/users`, `GET /api/users/:id/active` | `userLogic.listUsers`, `userLogic.isUserActive` | `tests/userLogic.test.js` | ✅ Implementado |
| **RF-06** | Baja lógica (`deleted = 1`) de cuenta propia o de cualquier usuario por parte de un administrador. | Usuario (propia) / Admin | `DELETE /api/users/:id` | `userLogic.deleteUser` | `tests/userLogic.test.js` | ✅ Implementado |

## Módulo 2 — Gestión de Tickets IT (Sprint 2)

| ID | Requisito Funcional | Roles | Endpoint(s) API | Capa Lógica | Tests | Estado |
|---|---|---|---|---|---|---|
| **RF-07** | Creación de tickets IT con título obligatorio, descripción opcional y prioridad validada (`baja`, `media`, `alta`) en estado inicial `abierto`. | Usuario / Admin | `POST /api/tickets` | `ticketLogic.createTicket` | `tests/ticketLogic.test.js` | ✅ Implementado |
| **RF-08** | Consulta de tickets: un usuario estándar solo ve sus propios tickets; un administrador ve todos los tickets del sistema. | Usuario / Admin | `GET /api/tickets` | `ticketLogic.listTickets` | `tests/ticketLogic.test.js` | ✅ Implementado |
| **RF-09** | Resolución de un ticket (`status = 'resuelto'`). El botón «Resolver» solo se muestra en interfaz a administradores en tickets abiertos y el servidor valida el rol obligatoriamente (`403`). | Admin | `PATCH /api/tickets/:id/resolve` | `ticketLogic.resolveTicket` | `tests/ticketLogic.test.js`, `tests/ticketPresentation.test.js` | ✅ Implementado |
| **RF-10** | Eliminación de un ticket por su autor o por un administrador (rechazo `403` a terceros). | Autor / Admin | `DELETE /api/tickets/:id` | `ticketLogic.deleteTicket` | `tests/ticketLogic.test.js` | ✅ Implementado |
| **RF-11** | Filtrado visual del listado de tickets por estado (`todos`, `abierto`, `resuelto`). | Usuario / Admin | Sin cambios de API (capa de presentación) | `public/ui.js` | Pendiente en PR #9 | 🚧 En revisión (Issue #8 / PR #9) |
