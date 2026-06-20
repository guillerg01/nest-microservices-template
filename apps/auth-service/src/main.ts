import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app/app.module';

/**
 * Un MICROSERVICIO no levanta un servidor HTTP. Se conecta a NATS y queda
 * "escuchando" mensajes. No tiene puerto web propio: habla solo por el broker.
 */
async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
    transport: Transport.NATS,
    options: { servers: [process.env.NATS_URL ?? 'nats://localhost:4222'] },
    bufferLogs: true,
  });

  app.useLogger(app.get(Logger));
  app.enableShutdownHooks(); // cierre ordenado (cierra conexiones DB/NATS)
  await app.listen();
}

bootstrap();
