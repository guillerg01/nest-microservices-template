import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import {
  EVENTS,
  TaskAssignedEvent,
  TaskCompletedEvent,
  TaskCreatedEvent,
} from '@nest-microservices-template/contracts';

/**
 * SERVICIO ORIENTADO A EVENTOS.
 *
 * `@EventPattern` (a diferencia de `@MessagePattern`) NO devuelve respuesta.
 * Solo reacciona. Acá simulamos el envío de notificaciones (email, push, etc)
 * con un log. En la vida real conectarías nodemailer, Firebase, Twilio, etc.
 *
 * Lo lindo: tasks-service no sabe ni le importa quién escucha. Podrías agregar
 * un "analytics-service" que escuche los mismos eventos sin tocar tasks-service.
 */
@Controller()
export class NotificationsController {
  private readonly logger = new Logger('Notifications');

  @EventPattern(EVENTS.TASK_CREATED)
  onTaskCreated(@Payload() e: TaskCreatedEvent) {
    this.logger.log(
      `📧 Nueva tarea "${e.title}" (${e.taskId}) en proyecto ${e.projectId}` +
        (e.assigneeId ? ` asignada a ${e.assigneeId}` : ' sin asignar'),
    );
  }

  @EventPattern(EVENTS.TASK_ASSIGNED)
  onTaskAssigned(@Payload() e: TaskAssignedEvent) {
    this.logger.log(`👤 Tarea "${e.title}" asignada a ${e.assigneeId}`);
  }

  @EventPattern(EVENTS.TASK_COMPLETED)
  onTaskCompleted(@Payload() e: TaskCompletedEvent) {
    this.logger.log(`✅ Tarea "${e.title}" completada`);
  }
}
