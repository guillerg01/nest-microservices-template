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
  CreateTaskDto,
  TASK_PATTERNS,
  TaskResponse,
  UpdateTaskDto,
} from '@nest-microservices-template/contracts';
import { JwtAuthGuard } from '@nest-microservices-template/common';
import { TASKS_CLIENT, rpcSend } from '../clients';

@ApiTags('tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TasksController {
  constructor(@Inject(TASKS_CLIENT) private readonly tasks: ClientProxy) {}

  @Post()
  @ApiOperation({ summary: 'Crear tarea (dispara evento -> notifications)' })
  create(@Body() dto: CreateTaskDto) {
    return rpcSend<TaskResponse>(this.tasks, TASK_PATTERNS.CREATE, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todas las tareas' })
  findAll() {
    return rpcSend<TaskResponse[]>(this.tasks, TASK_PATTERNS.FIND_ALL, {});
  }

  @Get(':id')
  @ApiOperation({ summary: 'Ver una tarea' })
  findOne(@Param('id') id: string) {
    return rpcSend<TaskResponse>(this.tasks, TASK_PATTERNS.FIND_ONE, { id });
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar tarea (cambiar estado, asignar, etc)' })
  update(@Param('id') id: string, @Body() dto: UpdateTaskDto) {
    return rpcSend<TaskResponse>(this.tasks, TASK_PATTERNS.UPDATE, { id, dto });
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar tarea' })
  remove(@Param('id') id: string) {
    return rpcSend(this.tasks, TASK_PATTERNS.REMOVE, { id });
  }
}
