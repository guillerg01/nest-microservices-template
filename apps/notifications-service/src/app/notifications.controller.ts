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
    this.logger.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    this.logger.log(`📨 EVENTO RECIBIDO → ${EVENTS.TASK_CREATED}`);
    this.logger.log(`   taskId   : ${e.taskId}`);
    this.logger.log(`   title    : "${e.title}"`);
    this.logger.log(`   project  : ${e.projectId}`);
    this.logger.log(`   assignee : ${e.assigneeId ?? 'sin asignar'}`);
    this.logger.log(`   status   : ${e.status}`);
    this.logger.log(`   at       : ${e.occurredAt}`);
    this.logger.log(`📧 Simulando envío de email: "Nueva tarea asignada en tu proyecto"`);
    this.logger.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  }

  @EventPattern(EVENTS.TASK_ASSIGNED)
  onTaskAssigned(@Payload() e: TaskAssignedEvent) {
    this.logger.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    this.logger.log(`📨 EVENTO RECIBIDO → ${EVENTS.TASK_ASSIGNED}`);
    this.logger.log(`   taskId   : ${e.taskId}`);
    this.logger.log(`   title    : "${e.title}"`);
    this.logger.log(`   assignee : ${e.assigneeId}`);
    this.logger.log(`   at       : ${e.occurredAt}`);
    this.logger.log(`📱 Simulando push notification: "👤 Te asignaron una tarea"`);
    this.logger.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  }

  @EventPattern(EVENTS.TASK_COMPLETED)
  onTaskCompleted(@Payload() e: TaskCompletedEvent) {
    this.logger.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    this.logger.log(`📨 EVENTO RECIBIDO → ${EVENTS.TASK_COMPLETED}`);
    this.logger.log(`   taskId   : ${e.taskId}`);
    this.logger.log(`   title    : "${e.title}"`);
    this.logger.log(`   at       : ${e.occurredAt}`);
    this.logger.log(`🎉 Simulando Slack message: "✅ Tarea completada: ${e.title}"`);
    this.logger.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  }
}
