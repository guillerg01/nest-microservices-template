/**
 * MESSAGE PATTERNS & EVENTS
 * -------------------------
 * Estos son los "nombres" de los mensajes que viajan por NATS.
 *
 * Hay DOS tipos de comunicación en microservicios:
 *
 * 1) REQUEST / RESPONSE  -> usás `client.send(pattern, data)`
 *    El gateway pregunta y ESPERA la respuesta. Como un fetch.
 *    Lo usamos para CRUD (crear, leer, etc).
 *
 * 2) EVENT (pub/sub)     -> usás `client.emit(event, data)`
 *    El que emite NO espera respuesta. "Fire and forget".
 *    Varios servicios pueden escuchar el mismo evento.
 *    Lo usamos para notificaciones (algo pasó, avisá a quien le importe).
 *
 * Tener los nombres centralizados acá evita "magic strings" sueltos
 * y errores de tipeo entre el que manda y el que escucha.
 */

/** Patrones request/response del servicio de autenticación */
export const AUTH_PATTERNS = {
  REGISTER: 'auth.register',
  LOGIN: 'auth.login',
  VALIDATE_TOKEN: 'auth.validate_token',
  GET_USER: 'auth.get_user',
  HEALTH: 'auth.health',
} as const;

/** Patrones request/response del servicio de proyectos */
export const PROJECT_PATTERNS = {
  CREATE: 'project.create',
  FIND_ALL: 'project.find_all',
  FIND_ONE: 'project.find_one',
  UPDATE: 'project.update',
  REMOVE: 'project.remove',
  HEALTH: 'project.health',
} as const;

/** Patrones request/response del servicio de tareas */
export const TASK_PATTERNS = {
  CREATE: 'task.create',
  FIND_ALL: 'task.find_all',
  FIND_BY_PROJECT: 'task.find_by_project',
  FIND_ONE: 'task.find_one',
  UPDATE: 'task.update',
  REMOVE: 'task.remove',
  HEALTH: 'task.health',
} as const;

/**
 * EVENTOS (pub/sub). El servicio de tareas los EMITE,
 * el de notificaciones los ESCUCHA con @EventPattern.
 */
export const EVENTS = {
  TASK_CREATED: 'event.task.created',
  TASK_ASSIGNED: 'event.task.assigned',
  TASK_COMPLETED: 'event.task.completed',
} as const;
