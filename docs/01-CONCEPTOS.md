# 01 · Conceptos (para alguien nuevo en backend y microservicios)

No toques una sola línea de código hasta entender ESTO. Los conceptos primero.

## ¿Qué es un microservicio?

Imaginá un **monolito**: una sola aplicación gigante donde está todo —usuarios,
proyectos, tareas, notificaciones— compartiendo una sola base de datos. Funciona,
pero a medida que crece, todo se mezcla y un cambio chico puede romper algo lejos.

**Microservicios**: dividís esa app en varias apps chiquitas. Cada una:

- Es **dueña de un dominio** (auth, proyectos, tareas…).
- Tiene **su propia base de datos** (nadie más la toca).
- Se **despliega y escala sola** (si las tareas reciben mucho tráfico, escalás
  solo `tasks-service`, no todo).
- Habla con las demás **por mensajes**, no llamando funciones directo.

> Regla de oro: **un servicio NUNCA accede a la base de datos de otro.**
> Si necesita datos ajenos, los pide por mensaje. Esto es lo que da independencia.

## ¿Qué es el "transporte" / broker? (NATS)

Los servicios no se llaman directo entre sí. Mandan mensajes a un **broker**
(en este template, **NATS**). El broker entrega el mensaje a quien corresponda.

Ventaja: el que manda no necesita saber DÓNDE está el otro, ni si hay 1 o 5
copias corriendo. Solo manda al broker. Eso desacopla y permite escalar.

Hay **dos formas** de comunicarse:

| Tipo | Método | ¿Espera respuesta? | Ejemplo |
|------|--------|--------------------|---------|
| **Request/Response** | `client.send()` + `@MessagePattern()` | Sí | "Creá esta tarea y devolveme el resultado" |
| **Evento (pub/sub)** | `client.emit()` + `@EventPattern()` | No | "Pasó algo (task.created), avisá a quien le importe" |

El segundo es clave: `tasks-service` emite `task.created` y **no sabe ni le
importa** quién escucha. `notifications-service` reacciona. Podrías sumar un
`analytics-service` que escuche lo mismo **sin tocar** `tasks-service`.

## ¿Qué es el API Gateway?

Es la **única puerta de entrada HTTP**. El navegador / app móvil habla solo con
el gateway. El gateway:

1. Valida el **JWT** (autenticación en el borde).
2. Valida los datos de entrada (DTOs).
3. Traduce la petición HTTP a un **mensaje NATS** al servicio correcto.
4. A veces **agrega** datos de varios servicios en una sola respuesta.

Los microservicios internos no exponen HTTP: solo escuchan NATS. Más seguro.

## ¿Por qué "database per service"?

Si dos servicios comparten tabla, quedan **acoplados**: no podés cambiar el
esquema de uno sin arriesgar al otro, ni desplegarlos por separado. Con una base
por servicio, cada equipo evoluciona su parte libremente. El "precio" es que no
hay JOINs entre servicios: para combinar datos, el gateway orquesta varias
llamadas (lo verás en `GET /projects/:id/tasks`).

## El "contrato" compartido (`libs/contracts`)

Para que el que manda y el que escucha hablen el MISMO idioma, centralizamos en
`libs/contracts`:

- Los **nombres de los mensajes** (`AUTH_PATTERNS`, `TASK_PATTERNS`, `EVENTS`).
- Los **DTOs** (forma de los datos + validaciones).
- Los **payloads de eventos**.

Si cambiás un DTO, TypeScript te avisa en ambos lados. Cero "magic strings".

## Siguiente paso

➡️ Andá a [`02-EMPEZAR.md`](./02-EMPEZAR.md) para levantar todo y probarlo.
