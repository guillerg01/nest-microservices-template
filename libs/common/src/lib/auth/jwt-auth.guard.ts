import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import type { UserPayload } from '@nest-microservices-template/contracts';

/**
 * AUTENTICACIÓN EN EL BORDE (edge auth).
 *
 * Concepto clave de microservicios: validamos el JWT UNA sola vez, acá en el
 * gateway. Los servicios internos (projects, tasks) confían en que si el
 * mensaje llegó, ya pasó por el gateway. No revalidan el token => menos trabajo
 * repetido y menos acoplamiento.
 *
 * El auth-service FIRMA el token con JWT_SECRET. El gateway lo VERIFICA con el
 * mismo secreto. Mismo secreto compartido = confianza.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const header: string | undefined = req.headers['authorization'];

    if (!header?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Falta el token Bearer');
    }

    const token = header.slice('Bearer '.length);
    try {
      const payload = await this.jwt.verifyAsync<UserPayload>(token, {
        secret: this.config.get<string>('JWT_SECRET'),
      });
      // Adjuntamos el usuario al request para que @CurrentUser() lo lea.
      req.user = payload;
      return true;
    } catch {
      throw new UnauthorizedException('Token inválido o expirado');
    }
  }
}
