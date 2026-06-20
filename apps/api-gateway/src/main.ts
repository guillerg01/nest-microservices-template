import { join } from 'path';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Logger } from 'nestjs-pino';
import helmet from 'helmet';
import { AllExceptionsFilter } from '@nest-microservices-template/common';
import { AppModule } from './app/app.module';

/**
 * El GATEWAY es la ÚNICA app con servidor HTTP. Recibe peticiones REST del
 * mundo exterior y las reenvía a los microservicios por NATS.
 */
async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
  });
  app.useLogger(app.get(Logger));

  // Seguridad de cabeceras HTTP. CSP off para que el tester embebido funcione.
  app.use(helmet({ contentSecurityPolicy: false }));
  app.enableCors();

  app.setGlobalPrefix('api', { exclude: ['/'] });

  // Validación automática de todos los DTOs entrantes.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // descarta props no declaradas en el DTO
      forbidNonWhitelisted: true, // o rechaza si vienen
      transform: true, // convierte tipos (string -> number, etc)
    }),
  );

  // Formato de error uniforme para toda la API.
  app.useGlobalFilters(new AllExceptionsFilter());

  // Swagger / OpenAPI en /docs
  const config = new DocumentBuilder()
    .setTitle('Nest Microservices Template')
    .setDescription('API Gateway — gestión de proyectos y tareas')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, config));

  // Sirve el TESTER GUIADO (HTML estático) en la raíz "/".
  app.useStaticAssets(join(__dirname, 'assets'));

  app.enableShutdownHooks();
  const port = process.env.PORT ?? 3000;
  await app.listen(port);
}

bootstrap();
