import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { LoggerModule } from 'nestjs-pino';
import {
  buildEnvSchema,
  dbEnvSchema,
  loggerConfig,
} from '@nest-microservices-template/common';
import { buildDataSourceOptions } from '@nest-microservices-template/database';
import { Task } from './entities/task.entity';
import { TasksService } from './tasks.service';
import { TasksController } from './tasks.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: buildEnvSchema(dbEnvSchema),
    }),
    LoggerModule.forRoot(loggerConfig('tasks-service')),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => buildDataSourceOptions(config, [Task]),
    }),
    TypeOrmModule.forFeature([Task]),
    // Cliente NATS para EMITIR eventos (token 'EVENTS_BUS').
    ClientsModule.registerAsync([
      {
        name: 'EVENTS_BUS',
        inject: [ConfigService],
        useFactory: (config: ConfigService) => ({
          transport: Transport.NATS,
          options: { servers: [config.get<string>('NATS_URL') ?? 'nats://localhost:4222'] },
        }),
      },
    ]),
  ],
  controllers: [TasksController],
  providers: [TasksService],
})
export class AppModule {}
