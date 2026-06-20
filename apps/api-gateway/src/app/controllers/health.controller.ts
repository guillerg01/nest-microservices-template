import { Controller, Get, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { catchError, firstValueFrom, of, timeout } from 'rxjs';
import {
  AUTH_PATTERNS,
  PROJECT_PATTERNS,
  TASK_PATTERNS,
} from '@nest-microservices-template/contracts';
import { AUTH_CLIENT, PROJECTS_CLIENT, TASKS_CLIENT } from '../clients';

/**
 * Health check agregado: el gateway pregunta "¿estás vivo?" a cada servicio
 * por NATS y junta las respuestas. Si uno no contesta en 2s, lo marca "down".
 */
@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(
    @Inject(AUTH_CLIENT) private readonly auth: ClientProxy,
    @Inject(PROJECTS_CLIENT) private readonly projects: ClientProxy,
    @Inject(TASKS_CLIENT) private readonly tasks: ClientProxy,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Estado del gateway y de cada microservicio' })
  async check() {
    const [auth, projects, tasks] = await Promise.all([
      this.ping(this.auth, AUTH_PATTERNS.HEALTH),
      this.ping(this.projects, PROJECT_PATTERNS.HEALTH),
      this.ping(this.tasks, TASK_PATTERNS.HEALTH),
    ]);
    const services = { auth, projects, tasks };
    const allUp = Object.values(services).every((s) => s === 'up');
    return { gateway: 'up', status: allUp ? 'ok' : 'degraded', services };
  }

  private ping(client: ClientProxy, pattern: string): Promise<'up' | 'down'> {
    return firstValueFrom(
      client.send(pattern, {}).pipe(
        timeout(2000),
        // si responde -> up; si error/timeout -> down
        catchError(() => of('down' as const)),
      ),
    ).then((r) => (r === 'down' ? 'down' : 'up'));
  }
}
