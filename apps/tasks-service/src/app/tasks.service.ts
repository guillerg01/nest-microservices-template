import { Inject, Injectable } from '@nestjs/common';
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
  constructor(
    @InjectRepository(Task) private readonly tasks: Repository<Task>,
    // ClientProxy = el "teléfono" para EMITIR eventos hacia NATS.
    @Inject('EVENTS_BUS') private readonly bus: ClientProxy,
  ) {}

  async create(dto: CreateTaskDto): Promise<TaskResponse> {
    const task = this.tasks.create({
      title: dto.title,
      description: dto.description ?? null,
      projectId: dto.projectId,
      assigneeId: dto.assigneeId ?? null,
      status: TaskStatus.TODO,
    });
    const saved = await this.tasks.save(task);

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
    this.bus.emit(EVENTS.TASK_CREATED, event);

    return this.toResponse(saved);
  }

  async findAll(): Promise<TaskResponse[]> {
    const list = await this.tasks.find({ order: { createdAt: 'DESC' } });
    return list.map((t) => this.toResponse(t));
  }

  async findByProject(projectId: string): Promise<TaskResponse[]> {
    const list = await this.tasks.find({
      where: { projectId },
      order: { createdAt: 'DESC' },
    });
    return list.map((t) => this.toResponse(t));
  }

  async findOne(id: string): Promise<TaskResponse> {
    return this.toResponse(await this.getOrFail(id));
  }

  async update(id: string, dto: UpdateTaskDto): Promise<TaskResponse> {
    const task = await this.getOrFail(id);
    const wasDone = task.status === TaskStatus.DONE;
    Object.assign(task, dto);
    const saved = await this.tasks.save(task);

    if (dto.assigneeId) {
      this.bus.emit(EVENTS.TASK_ASSIGNED, {
        taskId: saved.id,
        title: saved.title,
        assigneeId: dto.assigneeId,
        occurredAt: new Date().toISOString(),
      });
    }
    if (!wasDone && saved.status === TaskStatus.DONE) {
      this.bus.emit(EVENTS.TASK_COMPLETED, {
        taskId: saved.id,
        title: saved.title,
        occurredAt: new Date().toISOString(),
      });
    }

    return this.toResponse(saved);
  }

  async remove(id: string): Promise<{ deleted: true }> {
    const task = await this.getOrFail(id);
    await this.tasks.remove(task);
    return { deleted: true };
  }

  private async getOrFail(id: string): Promise<Task> {
    const task = await this.tasks.findOne({ where: { id } });
    if (!task) throw new RpcException({ status: 404, message: 'Tarea no encontrada' });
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
