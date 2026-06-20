import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CreateProjectDto,
  PROJECT_PATTERNS,
  ProjectResponse,
  TASK_PATTERNS,
  TaskResponse,
  UpdateProjectDto,
  UserPayload,
} from '@nest-microservices-template/contracts';
import {
  CurrentUser,
  JwtAuthGuard,
} from '@nest-microservices-template/common';
import { PROJECTS_CLIENT, TASKS_CLIENT, rpcSend } from '../clients';

@ApiTags('projects')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard) // todas las rutas requieren JWT válido
@Controller('projects')
export class ProjectsController {
  constructor(
    @Inject(PROJECTS_CLIENT) private readonly projects: ClientProxy,
    @Inject(TASKS_CLIENT) private readonly tasks: ClientProxy,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Crear proyecto' })
  create(@CurrentUser() user: UserPayload, @Body() dto: CreateProjectDto) {
    return rpcSend<ProjectResponse>(this.projects, PROJECT_PATTERNS.CREATE, {
      ownerId: user.sub,
      dto,
    });
  }

  @Get()
  @ApiOperation({ summary: 'Listar mis proyectos' })
  findAll(@CurrentUser() user: UserPayload) {
    return rpcSend<ProjectResponse[]>(this.projects, PROJECT_PATTERNS.FIND_ALL, {
      ownerId: user.sub,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Ver un proyecto' })
  findOne(@Param('id') id: string) {
    return rpcSend<ProjectResponse>(this.projects, PROJECT_PATTERNS.FIND_ONE, { id });
  }

  @Get(':id/tasks')
  @ApiOperation({ summary: 'Tareas de un proyecto (agrega datos de tasks-service)' })
  findTasks(@Param('id') id: string) {
    // AGREGACIÓN: el gateway combina/orquesta llamadas a varios servicios.
    return rpcSend<TaskResponse[]>(this.tasks, TASK_PATTERNS.FIND_BY_PROJECT, {
      projectId: id,
    });
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar proyecto' })
  update(@Param('id') id: string, @Body() dto: UpdateProjectDto) {
    return rpcSend<ProjectResponse>(this.projects, PROJECT_PATTERNS.UPDATE, { id, dto });
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar proyecto' })
  remove(@Param('id') id: string) {
    return rpcSend(this.projects, PROJECT_PATTERNS.REMOVE, { id });
  }
}
