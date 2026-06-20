import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { LoggerModule } from 'nestjs-pino';
import {
  buildEnvSchema,
  JwtAuthGuard,
  loggerConfig,
} from '@nest-microservices-template/common';
import { AUTH_CLIENT, PROJECTS_CLIENT, TASKS_CLIENT } from './clients';
import { AuthController } from './controllers/auth.controller';
import { ProjectsController } from './controllers/projects.controller';
import { TasksController } from './controllers/tasks.controller';
import { HealthController } from './controllers/health.controller';
import { LoggingInterceptor } from './logging.interceptor';

const natsClient = (name: string) => ({
  name,
  inject: [ConfigService],
  useFactory: (config: ConfigService) => ({
    transport: Transport.NATS as const,
    options: { servers: [config.get<string>('NATS_URL') ?? 'nats://localhost:4222'] },
  }),
});

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validationSchema: buildEnvSchema() }),
    LoggerModule.forRoot(loggerConfig('api-gateway')),
    // Rate limiting: 100 requests cada 60s por IP.
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
    JwtModule.registerAsync({
      global: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),
      }),
    }),
    // Un cliente NATS por cada microservicio con el que hablamos.
    ClientsModule.registerAsync([
      natsClient(AUTH_CLIENT),
      natsClient(PROJECTS_CLIENT),
      natsClient(TASKS_CLIENT),
    ]),
  ],
  controllers: [AuthController, ProjectsController, TasksController, HealthController],
  providers: [
    JwtAuthGuard,
    { provide: APP_GUARD, useClass: ThrottlerGuard },    // throttler global
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor }, // HTTP logging
  ],
})
export class AppModule {}
