# 🧩 Nest Microservices Template

Plantilla **lista para producción** y **didáctica** de un backend de
**microservicios** con NestJS, pensada para alguien que está aprendiendo backend
y microservicios. Compacta, completa y 100% funcional.

> Dominio de ejemplo: **gestión de proyectos y tareas** (estilo Trello mínimo),
> end-to-end: registro → login → proyecto → tarea → evento → notificación.

## ✨ Qué incluye (ejemplos de todo)

- **Nx monorepo** — varias apps + librerías compartidas, build cacheado.
- **API Gateway** (HTTP) + **4 microservicios** que solo hablan por **NATS**.
- **2 patrones de mensajería**: request/response (`@MessagePattern`) y eventos
  pub/sub (`@EventPattern` / `emit`).
- **Database-per-service** con **TypeORM** + **Postgres**.
- **Auth JWT** en el borde (gateway), con `bcrypt`.
- **Validación** automática de DTOs (`class-validator`).
- **Swagger / OpenAPI** en `/docs`.
- **Logging estructurado** con Pino.
- **Health checks** agregados.
- **Rate limiting**, **Helmet**, **CORS**, filtro de errores global, graceful
  shutdown.
- **Docker Compose**: todo arriba con un comando.
- **CI** con GitHub Actions.
- 🧭 **Tour guiado interactivo** para probar el flujo completo desde el navegador.

## 🚀 Arranque rápido

```bash
cp .env.example .env
docker compose up --build
```

Luego abrí:

| URL | Qué es |
|-----|--------|
| http://localhost:3000/ | 🧭 Tour guiado interactivo (probá todo acá) |
| http://localhost:3000/docs | 📚 Swagger / OpenAPI |
| http://localhost:3000/api/health | ❤️ Estado de todos los servicios |
| http://localhost:8222/ | 📊 Monitor de NATS |

## 🗺️ Arquitectura (resumen)

```
Browser ──HTTP──▶ API Gateway ──NATS──▶ auth / projects / tasks
                                   └─evento─▶ notifications  (sin DB)
```

Cada servicio tiene su propia base de datos y nunca toca la de otro.

## 📚 Documentación (leé en orden)

1. [`docs/01-CONCEPTOS.md`](docs/01-CONCEPTOS.md) — qué es un microservicio, broker, gateway, DB-per-service.
2. [`docs/02-EMPEZAR.md`](docs/02-EMPEZAR.md) — levantar todo paso a paso.
3. [`docs/03-ARQUITECTURA.md`](docs/03-ARQUITECTURA.md) — diagramas y flujo de un request.
4. [`docs/04-AGREGAR-SERVICIO.md`](docs/04-AGREGAR-SERVICIO.md) — cómo extender el template.

## 🧱 Estructura

```
apps/
  api-gateway/            # HTTP + Swagger + JWT + tour guiado
  auth-service/           # usuarios, login, JWT          (auth_db)
  projects-service/       # CRUD proyectos                (projects_db)
  tasks-service/          # CRUD tareas + emite eventos   (tasks_db)
  notifications-service/  # escucha eventos y notifica    (sin DB)
libs/
  contracts/              # patterns + DTOs + eventos (idioma común)
  common/                 # guard JWT, filtros, logger, validación env
  database/               # config TypeORM reutilizable
infra/postgres/init.sql   # crea una base por servicio
docker-compose.yml        # NATS + Postgres + 5 servicios
docs/                     # documentación didáctica
```

## 🛠️ Comandos

```bash
npx nx run-many --target=build --all   # compilar todo
npx nx run-many --target=test --all    # tests
npx nx serve api-gateway               # dev con recarga
npx nx graph                           # grafo de dependencias
```

## 🧪 Stack

NestJS 11 · Nx · NATS · TypeORM · Postgres · JWT · Pino · Swagger · BullMQ-ready
· Docker · GitHub Actions · TypeScript estricto.

## 📄 Licencia

MIT.
