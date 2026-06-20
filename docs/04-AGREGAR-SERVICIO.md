# 04 · Agregar un servicio nuevo (genérico)

El template es **genérico**: el patrón se repite. Para sumar, por ejemplo, un
`comments-service`, seguís estos pasos.

## 1. Generá la app

```bash
npx nx g @nx/nest:application --name=comments-service \
  --directory=apps/comments-service --e2eTestRunner=none
```

## 2. Definí el contrato (`libs/contracts`)

En `libs/contracts/src/lib/patterns.ts`:

```ts
export const COMMENT_PATTERNS = {
  CREATE: 'comment.create',
  FIND_BY_TASK: 'comment.find_by_task',
  HEALTH: 'comment.health',
} as const;
```

Creá `libs/contracts/src/lib/dto/comment.dto.ts` con tu `CreateCommentDto`
(usá `class-validator` + `@ApiProperty`) y exportalo en `src/index.ts`.

## 3. Implementá el servicio

Copiá la estructura de `apps/projects-service`:

- `entities/comment.entity.ts` (TypeORM).
- `comments.service.ts` (lógica + `RpcException` para errores).
- `comments.controller.ts` con `@MessagePattern(COMMENT_PATTERNS.X)`.
- `app.module.ts`: `ConfigModule` + `LoggerModule` + `TypeOrmModule` (con tu
  entidad) + `ClientsModule` si vas a **emitir eventos**.
- `main.ts`: copialo tal cual de otro servicio (bootstrap de microservicio NATS).

## 4. Conectalo en el gateway

- Agregá un token de cliente en `apps/api-gateway/src/app/clients.ts`
  (`export const COMMENTS_CLIENT = 'COMMENTS_CLIENT';`).
- Registralo en `app.module.ts` del gateway (`natsClient(COMMENTS_CLIENT)`).
- Creá `controllers/comments.controller.ts` (HTTP) que use `rpcSend(...)`.

## 5. Infra

- Agregá `comments_db` en `infra/postgres/init.sql`.
- Agregá el servicio en `docker-compose.yml` (copiá un bloque y cambiá `APP` y
  `DB_NAME`).

## 6. ¿Eventos?

- Para **emitir**: inyectá `ClientProxy` (token `EVENTS_BUS`) como en
  `tasks-service` y llamá `this.bus.emit(EVENTS.X, payload)`.
- Para **escuchar**: usá `@EventPattern(EVENTS.X)` como en
  `notifications-service`.

## Checklist

- [ ] Contrato en `libs/contracts` (patterns + DTOs + export)
- [ ] Servicio con su entidad, service, controller, module, main
- [ ] Cliente + controlador HTTP en el gateway
- [ ] Base de datos en `init.sql` + bloque en `docker-compose.yml`
- [ ] `npx nx build comments-service` compila
- [ ] Probado desde `/docs` o el tour guiado
