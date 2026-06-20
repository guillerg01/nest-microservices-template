import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';

/**
 * Filtro global de errores para el GATEWAY (capa HTTP).
 *
 * Atrapa CUALQUIER excepción y devuelve siempre la misma forma de JSON. Así el
 * cliente nunca recibe un stack trace crudo, y los errores que vienen rechazados
 * desde un microservicio (vía NATS) se traducen a una respuesta HTTP coherente.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exceptions');

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse();
    const req = ctx.getRequest();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: unknown = 'Error interno del servidor';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      message = exception.getResponse();
    } else if (this.isRpcError(exception)) {
      // Error que un microservicio rechazó vía RpcException.
      status = (exception.status as number) ?? HttpStatus.BAD_REQUEST;
      message = exception.message;
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    this.logger.error(`${req.method} ${req.url} -> ${status}: ${JSON.stringify(message)}`);

    res.status(status).json({
      statusCode: status,
      path: req.url,
      timestamp: new Date().toISOString(),
      error: typeof message === 'string' ? message : (message as Record<string, unknown>),
    });
  }

  private isRpcError(e: unknown): e is { status?: number; message?: string } {
    return typeof e === 'object' && e !== null && 'message' in e;
  }
}
