import type { Params } from 'nestjs-pino';

/**
 * Configuración de logging estructurado (JSON) con Pino.
 *
 * En desarrollo: salida bonita y coloreada (pino-pretty).
 * En producción: JSON puro, ideal para agregadores (Datadog, Loki, etc).
 *
 * `serviceName` aparece en cada línea => sabés qué microservicio logueó qué.
 */
export function loggerConfig(serviceName: string): Params {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    pinoHttp: {
      name: serviceName,
      level: process.env.LOG_LEVEL ?? (isProd ? 'info' : 'debug'),
      transport: isProd
        ? undefined
        : {
            target: 'pino-pretty',
            options: { singleLine: true, colorize: true, translateTime: 'SYS:HH:MM:ss' },
          },
      // No logueamos secretos ni tokens.
      redact: ['req.headers.authorization', 'req.body.password'],
    },
  };
}
