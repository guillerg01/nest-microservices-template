import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { UserPayload } from '@nest-microservices-template/contracts';

/**
 * Decorador para inyectar el usuario autenticado en un controlador del gateway:
 *
 *   @Get()
 *   miRuta(@CurrentUser() user: UserPayload) { ... }
 *
 * Lee `req.user`, que el JwtAuthGuard dejó tras verificar el token.
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): UserPayload => {
    const req = ctx.switchToHttp().getRequest();
    return req.user as UserPayload;
  },
);
