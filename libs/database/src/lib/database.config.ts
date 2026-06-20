import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';

/**
 * Factory de configuración de TypeORM (Postgres).
 *
 * DATABASE-PER-SERVICE: cada microservicio tiene SU base de datos y pasa SUS
 * entidades. Nunca comparten tablas. Esto es lo que permite escalar y desplegar
 * servicios de forma independiente.
 *
 * `synchronize` crea/actualiza tablas automáticamente. Comodísimo para aprender
 * y desarrollar. En producción real se usan MIGRACIONES (ver docs).
 */
export function buildDataSourceOptions(
  config: ConfigService,
  entities: Function[],
): TypeOrmModuleOptions {
  return {
    type: 'postgres',
    host: config.get<string>('DB_HOST'),
    port: config.get<number>('DB_PORT'),
    username: config.get<string>('DB_USER'),
    password: config.get<string>('DB_PASSWORD'),
    database: config.get<string>('DB_NAME'),
    entities,
    // synchronize crea/actualiza tablas solo. Por defecto: ON fuera de producción.
    // DB_SYNCHRONIZE=true lo fuerza (lo usamos en docker para que funcione out-of-the-box).
    // En producción real: synchronize=false + migraciones.
    synchronize:
      config.get<boolean>('DB_SYNCHRONIZE') === true ||
      config.get('NODE_ENV') !== 'production',
    autoLoadEntities: true,
  };
}
