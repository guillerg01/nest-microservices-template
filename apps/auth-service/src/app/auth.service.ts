import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { RpcException } from '@nestjs/microservices';
import * as bcrypt from 'bcryptjs';
import type {
  AuthResponse,
  LoginDto,
  RegisterDto,
  UserPayload,
} from '@nest-microservices-template/contracts';
import { User } from './entities/user.entity';

@Injectable()
export class AuthService {
  private readonly logger = new Logger('AuthService');

  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly jwt: JwtService,
  ) {}

  /** Crea usuario + devuelve token. Falla si el email ya existe. */
  async register(dto: RegisterDto): Promise<AuthResponse> {
    this.logger.log(`🔍 Verificando si email existe | email: ${dto.email}`);
    const exists = await this.users.findOne({ where: { email: dto.email } });
    if (exists) {
      this.logger.warn(`⚠️  Registro bloqueado — email duplicado | email: ${dto.email}`);
      // RpcException viaja por NATS y el gateway lo convierte en HTTP 4xx.
      throw new RpcException({ status: 409, message: 'El email ya está registrado' });
    }

    this.logger.log(`🔐 Hasheando contraseña (bcrypt, 10 rondas)…`);
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = this.users.create({ email: dto.email, name: dto.name, passwordHash });
    const saved = await this.users.save(user);
    this.logger.log(`✅ Usuario creado | id: ${saved.id} | email: ${saved.email}`);
    return this.buildAuthResponse(saved);
  }

  /** Verifica credenciales + devuelve token. */
  async login(dto: LoginDto): Promise<AuthResponse> {
    this.logger.log(`🔍 Buscando usuario en DB | email: ${dto.email}`);
    const user = await this.users.findOne({ where: { email: dto.email } });
    if (!user) {
      this.logger.warn(`⚠️  Login fallido — usuario no encontrado | email: ${dto.email}`);
      throw new RpcException({ status: 401, message: 'Credenciales inválidas' });
    }

    this.logger.log(`🔐 Comparando contraseña con bcrypt…`);
    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      this.logger.warn(`⚠️  Login fallido — contraseña incorrecta | email: ${dto.email}`);
      throw new RpcException({ status: 401, message: 'Credenciales inválidas' });
    }

    this.logger.log(`✅ Login exitoso | id: ${user.id} | email: ${user.email}`);
    return this.buildAuthResponse(user);
  }

  /** Verifica un token y devuelve su payload (usado para introspección). */
  async validateToken(token: string): Promise<UserPayload> {
    try {
      const payload = await this.jwt.verifyAsync<UserPayload>(token);
      this.logger.debug(`✅ Token válido | sub: ${payload.sub}`);
      return payload;
    } catch (err) {
      this.logger.warn(`⚠️  Token inválido | error: ${(err as Error).message}`);
      throw new RpcException({ status: 401, message: 'Token inválido' });
    }
  }

  async getUser(id: string): Promise<UserPayload> {
    this.logger.log(`🔍 Buscando usuario | id: ${id}`);
    const user = await this.users.findOne({ where: { id } });
    if (!user) {
      this.logger.warn(`⚠️  Usuario no encontrado | id: ${id}`);
      throw new RpcException({ status: 404, message: 'Usuario no encontrado' });
    }
    this.logger.log(`✅ Usuario encontrado | email: ${user.email}`);
    return { sub: user.id, email: user.email, name: user.name };
  }

  private async buildAuthResponse(user: User): Promise<AuthResponse> {
    this.logger.log(`🎟️  Generando JWT | sub: ${user.id}`);
    const payload: UserPayload = { sub: user.id, email: user.email, name: user.name };
    const accessToken = await this.jwt.signAsync(payload);
    this.logger.log(`✅ JWT generado | expires: ${process.env['JWT_EXPIRES_IN'] ?? '1d'}`);
    return { accessToken, user: payload };
  }
}
