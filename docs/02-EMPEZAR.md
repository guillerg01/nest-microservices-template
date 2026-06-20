# 02 · Empezar (de cero a corriendo)

## Requisitos

- **Docker** + **Docker Compose** (la forma fácil, recomendada).
- O bien, para correr a mano: **Node 20+**, un **NATS** y un **Postgres** locales.

---

## Opción A — Todo con Docker (recomendada) 🐳

```bash
# 1. Copiá las variables de entorno
cp .env.example .env

# 2. Levantá TODO (broker + db + 5 servicios)
docker compose up --build
```

Cuando termine de buildear, abrí:

- 🧭 **Tour guiado interactivo:** http://localhost:3000/
- 📚 **Swagger (API docs):** http://localhost:3000/docs
- ❤️ **Health agregado:** http://localhost:3000/api/health
- 📊 **Monitor de NATS:** http://localhost:8222/

Probá el flujo completo desde el tour guiado (registro → proyecto → tarea →
evento). Mirá los logs de la terminal: vas a ver a `notifications-service`
reaccionar al evento `task.created`. **Eso** es pub/sub funcionando.

Para apagar todo:

```bash
docker compose down          # conserva los datos
docker compose down -v       # borra también la base de datos
```

---

## Opción B — A mano (para desarrollar con hot-reload)

Necesitás NATS y Postgres corriendo. La forma rápida es levantar SOLO la infra
con docker y correr las apps con Nx:

```bash
# 1. Infra (broker + base)
docker compose up nats postgres

# 2. Variables
cp .env.example .env   # NATS_URL=nats://localhost:4222 y DB_HOST=localhost

# 3. Instalá dependencias
npm install --legacy-peer-deps

# 4. Corré cada servicio en su propia terminal (con recarga)
npx nx serve auth-service
npx nx serve projects-service
npx nx serve tasks-service
npx nx serve notifications-service
npx nx serve api-gateway
```

> Nota: en modo local cada servicio usa la base que diga su `DB_NAME`. Para
> correr a mano, exportá `DB_NAME=auth_db` (etc.) antes de cada `serve`, o usá
> un `.env` por servicio. Con Docker esto ya está resuelto.

---

## Comandos útiles

```bash
npx nx run-many --target=build --all   # compilar todo
npx nx run-many --target=test --all    # tests unitarios
npx nx graph                           # ver el grafo de dependencias
npx nx build api-gateway               # compilar una sola app
```

➡️ ¿Cómo está armado por dentro? Mirá [`03-ARQUITECTURA.md`](./03-ARQUITECTURA.md).
