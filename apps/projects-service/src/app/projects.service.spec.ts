import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { RpcException } from '@nestjs/microservices';
import { ProjectsService } from './projects.service';
import { Project } from './entities/project.entity';

/**
 * Test unitario: la lógica del servicio, con el repositorio MOCKEADO.
 * No toca una base de datos real => rápido y aislado.
 */
describe('ProjectsService', () => {
  let service: ProjectsService;
  const repo = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        ProjectsService,
        { provide: getRepositoryToken(Project), useValue: repo },
      ],
    }).compile();
    service = moduleRef.get(ProjectsService);
  });

  it('crea un proyecto asignando el ownerId', async () => {
    const now = new Date();
    repo.create.mockReturnValue({ name: 'P', description: null, ownerId: 'u1' });
    repo.save.mockResolvedValue({
      id: 'p1', name: 'P', description: null, ownerId: 'u1', createdAt: now, updatedAt: now,
    });

    const res = await service.create('u1', { name: 'P' });

    expect(repo.create).toHaveBeenCalledWith({ name: 'P', description: null, ownerId: 'u1' });
    expect(res.id).toBe('p1');
    expect(res.ownerId).toBe('u1');
  });

  it('lanza RpcException 404 si el proyecto no existe', async () => {
    repo.findOne.mockResolvedValue(null);
    await expect(service.findOne('nope')).rejects.toBeInstanceOf(RpcException);
  });
});
