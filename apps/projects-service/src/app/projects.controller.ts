import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  CreateProjectDto,
  PROJECT_PATTERNS,
  UpdateProjectDto,
} from '@nest-microservices-template/contracts';
import { ProjectsService } from './projects.service';

@Controller()
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @MessagePattern(PROJECT_PATTERNS.CREATE)
  create(@Payload() data: { ownerId: string; dto: CreateProjectDto }) {
    return this.projects.create(data.ownerId, data.dto);
  }

  @MessagePattern(PROJECT_PATTERNS.FIND_ALL)
  findAll(@Payload() data: { ownerId: string }) {
    return this.projects.findAll(data.ownerId);
  }

  @MessagePattern(PROJECT_PATTERNS.FIND_ONE)
  findOne(@Payload() data: { id: string }) {
    return this.projects.findOne(data.id);
  }

  @MessagePattern(PROJECT_PATTERNS.UPDATE)
  update(@Payload() data: { id: string; dto: UpdateProjectDto }) {
    return this.projects.update(data.id, data.dto);
  }

  @MessagePattern(PROJECT_PATTERNS.REMOVE)
  remove(@Payload() data: { id: string }) {
    return this.projects.remove(data.id);
  }

  @MessagePattern(PROJECT_PATTERNS.HEALTH)
  health() {
    return { service: 'projects-service', status: 'ok' };
  }
}
