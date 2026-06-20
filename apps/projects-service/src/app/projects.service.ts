import { Injectable } from '@nestjs/common';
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
  constructor(
    @InjectRepository(Project) private readonly projects: Repository<Project>,
  ) {}

  async create(ownerId: string, dto: CreateProjectDto): Promise<ProjectResponse> {
    const project = this.projects.create({
      name: dto.name,
      description: dto.description ?? null,
      ownerId,
    });
    return this.toResponse(await this.projects.save(project));
  }

  async findAll(ownerId: string): Promise<ProjectResponse[]> {
    const list = await this.projects.find({
      where: { ownerId },
      order: { createdAt: 'DESC' },
    });
    return list.map((p) => this.toResponse(p));
  }

  async findOne(id: string): Promise<ProjectResponse> {
    return this.toResponse(await this.getOrFail(id));
  }

  async update(id: string, dto: UpdateProjectDto): Promise<ProjectResponse> {
    const project = await this.getOrFail(id);
    Object.assign(project, dto);
    return this.toResponse(await this.projects.save(project));
  }

  async remove(id: string): Promise<{ deleted: true }> {
    const project = await this.getOrFail(id);
    await this.projects.remove(project);
    return { deleted: true };
  }

  private async getOrFail(id: string): Promise<Project> {
    const project = await this.projects.findOne({ where: { id } });
    if (!project) throw new RpcException({ status: 404, message: 'Proyecto no encontrado' });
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
