import { Controller, Logger } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  CreateTaskDto,
  TASK_PATTERNS,
  UpdateTaskDto,
} from '@nest-microservices-template/contracts';
import { TasksService } from './tasks.service';

@Controller()
export class TasksController {
  private readonly logger = new Logger('TasksController');

  constructor(private readonly tasks: TasksService) {}

  @MessagePattern(TASK_PATTERNS.CREATE)
  create(@Payload() dto: CreateTaskDto) {
    this.logger.log(`📨 NATS → tasks.create | title: "${dto.title}" | project: ${dto.projectId}`);
    return this.tasks.create(dto);
  }

  @MessagePattern(TASK_PATTERNS.FIND_ALL)
  findAll() {
    this.logger.log(`📨 NATS → tasks.findAll`);
    return this.tasks.findAll();
  }

  @MessagePattern(TASK_PATTERNS.FIND_BY_PROJECT)
  findByProject(@Payload() data: { projectId: string }) {
    this.logger.log(`📨 NATS → tasks.findByProject | project: ${data.projectId}`);
    return this.tasks.findByProject(data.projectId);
  }

  @MessagePattern(TASK_PATTERNS.FIND_ONE)
  findOne(@Payload() data: { id: string }) {
    this.logger.log(`📨 NATS → tasks.findOne | id: ${data.id}`);
    return this.tasks.findOne(data.id);
  }

  @MessagePattern(TASK_PATTERNS.UPDATE)
  update(@Payload() data: { id: string; dto: UpdateTaskDto }) {
    this.logger.log(`📨 NATS → tasks.update | id: ${data.id} | cambios: ${JSON.stringify(data.dto)}`);
    return this.tasks.update(data.id, data.dto);
  }

  @MessagePattern(TASK_PATTERNS.REMOVE)
  remove(@Payload() data: { id: string }) {
    this.logger.log(`📨 NATS → tasks.remove | id: ${data.id}`);
    return this.tasks.remove(data.id);
  }

  @MessagePattern(TASK_PATTERNS.HEALTH)
  health() {
    this.logger.debug('📨 NATS → tasks.health');
    return { service: 'tasks-service', status: 'ok' };
  }
}
