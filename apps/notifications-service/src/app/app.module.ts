import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';
import { buildEnvSchema, loggerConfig } from '@nest-microservices-template/common';
import { NotificationsController } from './notifications.controller';

@Module({
  imports: [
    // Sin DB: este servicio no persiste, solo reacciona a eventos.
    ConfigModule.forRoot({ isGlobal: true, validationSchema: buildEnvSchema() }),
    LoggerModule.forRoot(loggerConfig('notifications-service')),
  ],
  controllers: [NotificationsController],
})
export class AppModule {}
