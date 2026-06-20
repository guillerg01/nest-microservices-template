import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { RpcException } from '@nestjs/microservices';
import { AuthService } from './auth.service';
import { User } from './entities/user.entity';

describe('AuthService', () => {
  let service: AuthService;
  const repo = { findOne: jest.fn(), create: jest.fn(), save: jest.fn() };
  const jwt = { signAsync: jest.fn().mockResolvedValue('fake.jwt.token') };

  beforeEach(async () => {
    jest.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(User), useValue: repo },
        { provide: JwtService, useValue: jwt },
      ],
    }).compile();
    service = moduleRef.get(AuthService);
  });

  it('registra un usuario y devuelve token + datos', async () => {
    repo.findOne.mockResolvedValue(null);
    repo.create.mockImplementation((u) => u);
    repo.save.mockResolvedValue({ id: 'u1', email: 'a@a.com', name: 'Ada' });

    const res = await service.register({ email: 'a@a.com', name: 'Ada', password: 'secret123' });

    expect(res.accessToken).toBe('fake.jwt.token');
    expect(res.user.email).toBe('a@a.com');
    // la contraseña se guarda hasheada, nunca en texto plano
    expect(repo.create).toHaveBeenCalledWith(
      expect.objectContaining({ passwordHash: expect.any(String) }),
    );
    expect(repo.create.mock.calls[0][0].passwordHash).not.toBe('secret123');
  });

  it('rechaza registro si el email ya existe (RpcException)', async () => {
    repo.findOne.mockResolvedValue({ id: 'u1' });
    await expect(
      service.register({ email: 'a@a.com', name: 'Ada', password: 'secret123' }),
    ).rejects.toBeInstanceOf(RpcException);
  });
});
