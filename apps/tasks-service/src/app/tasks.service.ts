import { Inject, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import {
  CreateTaskDto,
  EVENTS,
  TaskCreatedEvent,
  TaskResponse,
  TaskStatus,
  UpdateTaskDto,
} from '@nest-microservices-template/contracts';
import { Task } from './entities/task.entity';

@Injectable()
export class TasksService {
  private readonly logger = new Logger('TasksService');

  constructor(
    @InjectRepository(Task) private readonly tasks: Repository<Task>,
    // ClientProxy = el "teléfono" para EMITIR eventos hacia NATS.
    @Inject('EVENTS_BUS') private readonly bus: ClientProxy,
  ) {}

  async create(dto: CreateTaskDto): Promise<TaskResponse> {
    this.logger.log(`💾 Guardando tarea en DB | title: "${dto.title}" | project: ${dto.projectId}`);
    const task = this.tasks.create({
      title: dto.title,
      description: dto.description ?? null,
      projectId: dto.projectId,
      assigneeId: dto.assigneeId ?? null,
      status: TaskStatus.TODO,
    });
    const saved = await this.tasks.save(task);
    this.logger.log(`✅ Tarea creada | id: ${saved.id} | status: ${saved.status}`);

    // EVENTO pub/sub: avisamos "se creó una tarea". No esperamos respuesta.
    // notifications-service lo escucha y manda la notificación.
    const event: TaskCreatedEvent = {
      taskId: saved.id,
      title: saved.title,
      projectId: saved.projectId,
      assigneeId: saved.assigneeId,
      status: saved.status,
      occurredAt: new Date().toISOString(),
    };
    this.logger.log(`📡 Emitiendo evento NATS → ${EVENTS.TASK_CREATED} | taskId: ${saved.id}`);
    this.bus.emit(EVENTS.TASK_CREATED, event);
    this.logger.log(`🔥 Evento disparado (fire-and-forget) — notifications-service lo recibirá`);

    return this.toResponse(saved);
  }

  async findAll(): Promise<TaskResponse[]> {
    this.logger.log(`🔍 Listando todas las tareas`);
    const list = await this.tasks.find({ order: { createdAt: 'DESC' } });
    this.logger.log(`📋 ${list.length} tarea(s) encontrada(s)`);
    return list.map((t) => this.toResponse(t));
  }

  async findByProject(projectId: string): Promise<TaskResponse[]> {
    this.logger.log(`🔍 Listando tareas del proyecto | projectId: ${projectId}`);
    const list = await this.tasks.find({
      where: { projectId },
      order: { createdAt: 'DESC' },
    });
    this.logger.log(`📋 ${list.length} tarea(s) encontrada(s) en proyecto ${projectId}`);
    return list.map((t) => this.toResponse(t));
  }

  async findOne(id: string): Promise<TaskResponse> {
    this.logger.log(`🔍 Buscando tarea | id: ${id}`);
    return this.toResponse(await this.getOrFail(id));
  }

  async update(id: string, dto: UpdateTaskDto): Promise<TaskResponse> {
    this.logger.log(`✏️  Actualizando tarea | id: ${id}`);
    const task = await this.getOrFail(id);
    const prevStatus = task.status;
    const prevAssignee = task.assigneeId;
    Object.assign(task, dto);
    const saved = await this.tasks.save(task);
    this.logger.log(`✅ Tarea actualizada | id: ${saved.id} | status: ${prevStatus} → ${saved.status}`);

    if (dto.assigneeId && dto.assigneeId !== prevAssignee) {
      this.logger.log(`📡 Emitiendo evento NATS → ${EVENTS.TASK_ASSIGNED} | assignee: ${dto.assigneeId}`);
      this.bus.emit(EVENTS.TASK_ASSIGNED, {
        taskId: saved.id,
        title: saved.title,
        assigneeId: dto.assigneeId,
        occurredAt: new Date().toISOString(),
      });
    }
    if (prevStatus !== TaskStatus.DONE && saved.status === TaskStatus.DONE) {
      this.logger.log(`🎉 ¡Tarea completada! Emitiendo evento NATS → ${EVENTS.TASK_COMPLETED}`);
      this.bus.emit(EVENTS.TASK_COMPLETED, {
        taskId: saved.id,
        title: saved.title,
        occurredAt: new Date().toISOString(),
      });
    }

    return this.toResponse(saved);
  }

  async remove(id: string): Promise<{ deleted: true }> {
    this.logger.log(`🗑️  Eliminando tarea | id: ${id}`);
    const task = await this.getOrFail(id);
    await this.tasks.remove(task);
    this.logger.log(`✅ Tarea eliminada | id: ${id} | title: "${task.title}"`);
    return { deleted: true };
  }

  private async getOrFail(id: string): Promise<Task> {
    const task = await this.tasks.findOne({ where: { id } });
    if (!task) {
      this.logger.warn(`⚠️  Tarea no encontrada | id: ${id}`);
      throw new RpcException({ status: 404, message: 'Tarea no encontrada' });
    }
    this.logger.debug(`✅ Tarea encontrada | title: "${task.title}" | status: ${task.status}`);
    return task;
  }

  private toResponse(t: Task): TaskResponse {
    return {
      id: t.id,
      title: t.title,
      description: t.description,
      status: t.status,
      projectId: t.projectId,
      assigneeId: t.assigneeId,
      createdAt: t.createdAt.toISOString(),
      updatedAt: t.updatedAt.toISOString(),
    };
  }
}
