import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RpcException } from '@nestjs/microservices';
import type {
  CreateProjectDto,
  ProjectResponse,
  UpdateProjectDto,
} from '@nest-microservices-template/contracts';
import { Project } from './entities/project.entity';

@Injectable()
export class ProjectsService {
  private readonly logger = new Logger('ProjectsService');

  constructor(
    @InjectRepository(Project) private readonly projects: Repository<Project>,
  ) {}

  async create(ownerId: string, dto: CreateProjectDto): Promise<ProjectResponse> {
    this.logger.log(`💾 Guardando proyecto en DB | name: "${dto.name}" | owner: ${ownerId}`);
    const project = this.projects.create({
      name: dto.name,
      description: dto.description ?? null,
      ownerId,
    });
    const saved = await this.projects.save(project);
    this.logger.log(`✅ Proyecto creado | id: ${saved.id} | name: "${saved.name}"`);
    return this.toResponse(saved);
  }

  async findAll(ownerId: string): Promise<ProjectResponse[]> {
    this.logger.log(`🔍 Listando proyectos | owner: ${ownerId}`);
    const list = await this.projects.find({
      where: { ownerId },
      order: { createdAt: 'DESC' },
    });
    this.logger.log(`📋 ${list.length} proyecto(s) encontrado(s)`);
    return list.map((p) => this.toResponse(p));
  }

  async findOne(id: string): Promise<ProjectResponse> {
    this.logger.log(`🔍 Buscando proyecto | id: ${id}`);
    return this.toResponse(await this.getOrFail(id));
  }

  async update(id: string, dto: UpdateProjectDto): Promise<ProjectResponse> {
    this.logger.log(`✏️  Actualizando proyecto | id: ${id}`);
    const project = await this.getOrFail(id);
    Object.assign(project, dto);
    const saved = await this.projects.save(project);
    this.logger.log(`✅ Proyecto actualizado | id: ${saved.id} | name: "${saved.name}"`);
    return this.toResponse(saved);
  }

  async remove(id: string): Promise<{ deleted: true }> {
    this.logger.log(`🗑️  Eliminando proyecto | id: ${id}`);
    const project = await this.getOrFail(id);
    await this.projects.remove(project);
    this.logger.log(`✅ Proyecto eliminado | id: ${id}`);
    return { deleted: true };
  }

  private async getOrFail(id: string): Promise<Project> {
    const project = await this.projects.findOne({ where: { id } });
    if (!project) {
      this.logger.warn(`⚠️  Proyecto no encontrado | id: ${id}`);
      throw new RpcException({ status: 404, message: 'Proyecto no encontrado' });
    }
    this.logger.debug(`✅ Proyecto encontrado | name: "${project.name}"`);
    return project;
  }

  private toResponse(p: Project): ProjectResponse {
    return {
      id: p.id,
      name: p.name,
      description: p.description,
      ownerId: p.ownerId,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    };
  }
}
