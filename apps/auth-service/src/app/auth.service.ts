import { Injectable } from '@nestjs/common';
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
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly jwt: JwtService,
  ) {}

  /** Crea usuario + devuelve token. Falla si el email ya existe. */
  async register(dto: RegisterDto): Promise<AuthResponse> {
    const exists = await this.users.findOne({ where: { email: dto.email } });
    if (exists) {
      // RpcException viaja por NATS y el gateway lo convierte en HTTP 4xx.
      throw new RpcException({ status: 409, message: 'El email ya está registrado' });
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = this.users.create({ email: dto.email, name: dto.name, passwordHash });
    const saved = await this.users.save(user);
    return this.buildAuthResponse(saved);
  }

  /** Verifica credenciales + devuelve token. */
  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await this.users.findOne({ where: { email: dto.email } });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new RpcException({ status: 401, message: 'Credenciales inválidas' });
    }
    return this.buildAuthResponse(user);
  }

  /** Verifica un token y devuelve su payload (usado para introspección). */
  async validateToken(token: string): Promise<UserPayload> {
    try {
      return await this.jwt.verifyAsync<UserPayload>(token);
    } catch {
      throw new RpcException({ status: 401, message: 'Token inválido' });
    }
  }

  async getUser(id: string): Promise<UserPayload> {
    const user = await this.users.findOne({ where: { id } });
    if (!user) throw new RpcException({ status: 404, message: 'Usuario no encontrado' });
    return { sub: user.id, email: user.email, name: user.name };
  }

  private async buildAuthResponse(user: User): Promise<AuthResponse> {
    const payload: UserPayload = { sub: user.id, email: user.email, name: user.name };
    const accessToken = await this.jwt.signAsync(payload);
    return { accessToken, user: payload };
  }
}
