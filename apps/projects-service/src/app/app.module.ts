import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerModule } from 'nestjs-pino';
import {
  buildEnvSchema,
  dbEnvSchema,
  loggerConfig,
} from '@nest-microservices-template/common';
import { buildDataSourceOptions } from '@nest-microservices-template/database';
import { Project } from './entities/project.entity';
import { ProjectsService } from './projects.service';
import { ProjectsController } from './projects.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: buildEnvSchema(dbEnvSchema),
    }),
    LoggerModule.forRoot(loggerConfig('projects-service')),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => buildDataSourceOptions(config, [Project]),
    }),
    TypeOrmModule.forFeature([Project]),
  ],
  controllers: [ProjectsController],
  providers: [ProjectsService],
})
export class AppModule {}
