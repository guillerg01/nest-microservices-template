import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  CreateTaskDto,
  TASK_PATTERNS,
  UpdateTaskDto,
} from '@nest-microservices-template/contracts';
import { TasksService } from './tasks.service';

@Controller()
export class TasksController {
  constructor(private readonly tasks: TasksService) {}

  @MessagePattern(TASK_PATTERNS.CREATE)
  create(@Payload() dto: CreateTaskDto) {
    return this.tasks.create(dto);
  }

  @MessagePattern(TASK_PATTERNS.FIND_ALL)
  findAll() {
    return this.tasks.findAll();
  }

  @MessagePattern(TASK_PATTERNS.FIND_BY_PROJECT)
  findByProject(@Payload() data: { projectId: string }) {
    return this.tasks.findByProject(data.projectId);
  }

  @MessagePattern(TASK_PATTERNS.FIND_ONE)
  findOne(@Payload() data: { id: string }) {
    return this.tasks.findOne(data.id);
  }

  @MessagePattern(TASK_PATTERNS.UPDATE)
  update(@Payload() data: { id: string; dto: UpdateTaskDto }) {
    return this.tasks.update(data.id, data.dto);
  }

  @MessagePattern(TASK_PATTERNS.REMOVE)
  remove(@Payload() data: { id: string }) {
    return this.tasks.remove(data.id);
  }

  @MessagePattern(TASK_PATTERNS.HEALTH)
  health() {
    return { service: 'tasks-service', status: 'ok' };
  }
}
