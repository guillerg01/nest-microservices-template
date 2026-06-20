import * as Joi from 'joi';

/**
 * Validación de variables de entorno con Joi.
 *
 * Si falta una variable obligatoria o tiene un tipo inválido, la app NO arranca
 * y te avisa exactamente qué falta. Mejor fallar al inicio que a las 3 AM en prod.
 *
 * Cada servicio combina la base con lo suyo (ej. su propia DB).
 */
export const baseEnvSchema = {
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  NATS_URL: Joi.string().default('nats://localhost:4222'),
  JWT_SECRET: Joi.string().min(8).required(),
  JWT_EXPIRES_IN: Joi.string().default('1d'),
  LOG_LEVEL: Joi.string().optional(),
};

/** Variables de una base de datos Postgres (las usan auth/projects/tasks). */
export const dbEnvSchema = {
  DB_HOST: Joi.string().default('localhost'),
  DB_PORT: Joi.number().default(5432),
  DB_USER: Joi.string().required(),
  DB_PASSWORD: Joi.string().required(),
  DB_NAME: Joi.string().required(),
  DB_SYNCHRONIZE: Joi.boolean().default(false),
};

/** Helper para construir el schema final de un servicio. */
export function buildEnvSchema(extra: Record<string, Joi.Schema> = {}) {
  return Joi.object({ ...baseEnvSchema, ...extra });
}
