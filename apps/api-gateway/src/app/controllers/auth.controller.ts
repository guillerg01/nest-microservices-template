import { Body, Controller, Inject, Post } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  AUTH_PATTERNS,
  AuthResponse,
  LoginDto,
  RegisterDto,
} from '@nest-microservices-template/contracts';
import { AUTH_CLIENT, rpcSend } from '../clients';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(@Inject(AUTH_CLIENT) private readonly auth: ClientProxy) {}

  @Post('register')
  @ApiOperation({ summary: 'Crear cuenta y obtener token' })
  register(@Body() dto: RegisterDto) {
    return rpcSend<AuthResponse>(this.auth, AUTH_PATTERNS.REGISTER, dto);
  }

  @Post('login')
  @ApiOperation({ summary: 'Iniciar sesión y obtener token' })
  login(@Body() dto: LoginDto) {
    return rpcSend<AuthResponse>(this.auth, AUTH_PATTERNS.LOGIN, dto);
  }
}
