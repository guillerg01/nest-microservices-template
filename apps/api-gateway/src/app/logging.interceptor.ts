import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import type { Request, Response } from 'express';

/**
 * Interceptor que loguea TODAS las peticiones HTTP entrantes al gateway.
 * Muestra método, path, status code y tiempo de respuesta.
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(ctx: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = ctx.switchToHttp().getRequest<Request>();
    const res = ctx.switchToHttp().getResponse<Response>();
    const { method, url } = req;
    const start = Date.now();

    const userId = (req as Request & { user?: { sub?: string } }).user?.sub;
    const userTag = userId ? ` | user: ${userId.slice(0, 8)}…` : '';

    this.logger.log(`⟶  ${method} ${url}${userTag}`);

    return next.handle().pipe(
      tap(() => {
        const ms = Date.now() - start;
        const status = res.statusCode;
        const icon = status >= 400 ? '✗' : '✓';
        this.logger.log(`⟵  ${icon} ${method} ${url} → ${status} (${ms}ms)${userTag}`);
      }),
    );
  }
}
