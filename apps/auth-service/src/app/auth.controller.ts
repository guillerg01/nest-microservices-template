import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  AUTH_PATTERNS,
  LoginDto,
  RegisterDto,
} from '@nest-microservices-template/contracts';
import { AuthService } from './auth.service';

/**
 * Este controlador NO expone HTTP. Escucha MENSAJES de NATS.
 * `@MessagePattern` = "cuando llegue un mensaje con este nombre, ejecutá esto
 * y devolvé el resultado al que preguntó" (request/response).
 */
@Controller()
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @MessagePattern(AUTH_PATTERNS.REGISTER)
  register(@Payload() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @MessagePattern(AUTH_PATTERNS.LOGIN)
  login(@Payload() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @MessagePattern(AUTH_PATTERNS.VALIDATE_TOKEN)
  validate(@Payload() token: string) {
    return this.auth.validateToken(token);
  }

  @MessagePattern(AUTH_PATTERNS.GET_USER)
  getUser(@Payload() id: string) {
    return this.auth.getUser(id);
  }

  @MessagePattern(AUTH_PATTERNS.HEALTH)
  health() {
    return { service: 'auth-service', status: 'ok' };
  }
}
