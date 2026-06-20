# 03 · Arquitectura

## Diagrama general

```
                         HTTP (REST + Swagger + JWT)
   ┌──────────┐
   │ Cliente  │ ───────────────────────────┐
   └──────────┘                             ▼
                                  ┌─────────────────────┐
                                  │     API GATEWAY     │  (única puerta HTTP)
                                  │  valida JWT + DTOs  │
                                  └──────────┬──────────┘
                                             │  NATS (mensajes)
            ┌────────────────┬───────────────┼────────────────┐
            ▼                ▼                ▼                 ▼
     ┌────────────┐   ┌────────────┐   ┌────────────┐   ┌──────────────────┐
     │auth-service│   │projects-svc│   │ tasks-svc  │   │notifications-svc │
     └──────┬─────┘   └──────┬─────┘   └──────┬─────┘   └────────▲─────────┘
            │                │                │  emit(task.created) │
         auth_db         projects_db       tasks_db   ───evento────┘  (sin DB)
```

## Servicios

| Servicio | Tipo | DB | Responsabilidad |
|----------|------|----|-----------------|
| **api-gateway** | HTTP | — | Punto de entrada, JWT, validación, agrega respuestas |
| **auth-service** | NATS | auth_db | Registro, login, firma/valida JWT |
| **projects-service** | NATS | projects_db | CRUD de proyectos |
| **tasks-service** | NATS | tasks_db | CRUD de tareas + **emite eventos** |
| **notifications-service** | NATS (eventos) | — | Escucha eventos y "notifica" |

## Librerías compartidas (`libs/`)

| Lib | Qué contiene |
|-----|--------------|
| **contracts** | Patrones de mensajes, DTOs, payloads de eventos. El "idioma común". |
| **common** | Guard JWT, decorador `@CurrentUser`, filtro de errores, logger, validación de env. |
| **database** | Factory de configuración de TypeORM (Postgres). |

## Flujo de un request completo (crear una tarea)

```
1. Browser  ── POST /api/tasks {title, projectId} + Bearer <jwt> ──▶ api-gateway
2. api-gateway: JwtAuthGuard verifica el JWT (con JWT_SECRET).
3. api-gateway: ValidationPipe valida el CreateTaskDto.
4. api-gateway ── send('task.create', dto) ──▶ NATS ──▶ tasks-service
5. tasks-service: guarda la tarea en tasks_db.
6. tasks-service ── emit('event.task.created', {...}) ──▶ NATS  (no espera)
7. notifications-service: @EventPattern recibe el evento y loguea/notifica.
8. tasks-service responde la tarea creada ──▶ api-gateway ──▶ Browser (201)
```

Pasos 4 y 8 son **request/response**. Paso 6 es **evento (fire-and-forget)**.

## Autenticación en el borde (edge auth)

- `auth-service` **firma** el JWT con `JWT_SECRET`.
- `api-gateway` **verifica** el JWT con el mismo secreto (en `JwtAuthGuard`).
- `projects-service` y `tasks-service` **confían**: si el mensaje llegó, ya pasó
  por el gateway. No revalidan → menos trabajo repetido y menos acoplamiento.

## Manejo de errores entre servicios

Un microservicio lanza `RpcException({ status, message })`. Eso viaja por NATS.
El gateway lo atrapa (`rpcSend`) y lo convierte en el `HttpException` correcto
(404, 409, 401…). El cliente recibe siempre la misma forma de error JSON
(gracias a `AllExceptionsFilter`).

## Decisiones y tradeoffs

- **Un Postgres con 3 bases** en vez de 3 contenedores: más liviano para
  aprender. Lógicamente cada servicio solo conoce SU base → sigue siendo
  database-per-service. En producción real podrían ser instancias separadas.
- **`synchronize: true`** (TypeORM) crea las tablas solas en desarrollo. En
  producción se usan **migraciones** (no incluidas para mantenerlo simple).
- **JWT verificado solo en el gateway**: simple y eficiente. Si necesitaras
  confianza cero entre servicios, cada uno validaría el token (más seguro, más
  costo). El template ya expone `auth.validate_token` por si lo querés.

➡️ ¿Querés extenderlo? Mirá [`04-AGREGAR-SERVICIO.md`](./04-AGREGAR-SERVICIO.md).
