import { Controller, Logger } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  CreateProjectDto,
  PROJECT_PATTERNS,
  UpdateProjectDto,
} from '@nest-microservices-template/contracts';
import { ProjectsService } from './projects.service';

@Controller()
export class ProjectsController {
  private readonly logger = new Logger('ProjectsController');

  constructor(private readonly projects: ProjectsService) {}

  @MessagePattern(PROJECT_PATTERNS.CREATE)
  create(@Payload() data: { ownerId: string; dto: CreateProjectDto }) {
    this.logger.log(`📨 NATS → projects.create | owner: ${data.ownerId} | name: "${data.dto.name}"`);
    return this.projects.create(data.ownerId, data.dto);
  }

  @MessagePattern(PROJECT_PATTERNS.FIND_ALL)
  findAll(@Payload() data: { ownerId: string }) {
    this.logger.log(`📨 NATS → projects.findAll | owner: ${data.ownerId}`);
    return this.projects.findAll(data.ownerId);
  }

  @MessagePattern(PROJECT_PATTERNS.FIND_ONE)
  findOne(@Payload() data: { id: string }) {
    this.logger.log(`📨 NATS → projects.findOne | id: ${data.id}`);
    return this.projects.findOne(data.id);
  }

  @MessagePattern(PROJECT_PATTERNS.UPDATE)
  update(@Payload() data: { id: string; dto: UpdateProjectDto }) {
    this.logger.log(`📨 NATS → projects.update | id: ${data.id} | campos: ${JSON.stringify(data.dto)}`);
    return this.projects.update(data.id, data.dto);
  }

  @MessagePattern(PROJECT_PATTERNS.REMOVE)
  remove(@Payload() data: { id: string }) {
    this.logger.log(`📨 NATS → projects.remove | id: ${data.id}`);
    return this.projects.remove(data.id);
  }

  @MessagePattern(PROJECT_PATTERNS.HEALTH)
  health() {
    this.logger.debug('📨 NATS → projects.health');
    return { service: 'projects-service', status: 'ok' };
  }
}
