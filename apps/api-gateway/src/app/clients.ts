import { HttpException, HttpStatus } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { catchError, firstValueFrom, throwError } from 'rxjs';

/** Tokens de inyección de los clientes NATS hacia cada microservicio. */
export const AUTH_CLIENT = 'AUTH_CLIENT';
export const PROJECTS_CLIENT = 'PROJECTS_CLIENT';
export const TASKS_CLIENT = 'TASKS_CLIENT';

/**
 * Helper para hablar con un microservicio (request/response) y traducir sus
 * errores (RpcException) a errores HTTP. Así el cliente recibe el código
 * correcto (404, 409, etc) en vez de un 500 genérico.
 */
export function rpcSend<T>(client: ClientProxy, pattern: string, data: unknown): Promise<T> {
  return firstValueFrom(
    client.send<T>(pattern, data).pipe(
      catchError((err) => {
        // El error que llega de un microservicio puede ser:
        //  - RpcException({status, message})  -> status es un código HTTP (404, 409…)
        //  - un Error inesperado              -> NATS lo envuelve con status:'error' (string)
        // Solo confiamos en status si es un entero; si no, 500.
        const status = Number.isInteger(err?.status)
          ? (err.status as number)
          : HttpStatus.INTERNAL_SERVER_ERROR;
        const message = err?.message ?? 'Error en el microservicio';
        return throwError(() => new HttpException(message, status));
      }),
    ),
  );
}
