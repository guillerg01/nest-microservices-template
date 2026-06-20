import { TaskStatus } from './dto/task.dto';

/**
 * Payloads de los eventos pub/sub. Tipados para que el emisor (tasks-service)
 * y el oyente (notifications-service) hablen exactamente el mismo idioma.
 */
export interface TaskCreatedEvent {
  taskId: string;
  title: string;
  projectId: string;
  assigneeId: string | null;
  status: TaskStatus;
  occurredAt: string;
}

export interface TaskAssignedEvent {
  taskId: string;
  title: string;
  assigneeId: string;
  occurredAt: string;
}

export interface TaskCompletedEvent {
  taskId: string;
  title: string;
  occurredAt: string;
}
