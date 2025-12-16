import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { AdminUserService } from '../services/AdminUserService';
import { User } from '../models/User';
import { Profile } from '../models/Profile';
import { Role } from '../models/Role';

describe('AdminUserService', () => {
  let service: AdminUserService;
  let userRepository: Repository<User>;
  let profileRepository: Repository<Profile>;
  let roleRepository: Repository<Role>;
  let dataSource: DataSource;

  const mockUserRepository = {
    createQueryBuilder: jest.fn(() => ({
      where: jest.fn().mockReturnThis(),
      getOne: jest.fn(),
    })),
    save: jest.fn(),
    findOne: jest.fn(),
  };

  const mockProfileRepository = {
    createQueryBuilder: jest.fn(() => ({
      where: jest.fn().mockReturnThis(),
      getOne: jest.fn(),
    })),
    save: jest.fn(),
  };

  const mockRoleRepository = {
    findOne: jest.fn(),
  };

  const mockDataSource = {
    createQueryRunner: () => ({
      connect: jest.fn(),
      startTransaction: jest.fn(),
      manager: {
        save: jest.fn(),
      },
      commitTransaction: jest.fn(),
      rollbackTransaction: jest.fn(),
      release: jest.fn(),
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminUserService,
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
        {
          provide: getRepositoryToken(Profile),
          useValue: mockProfileRepository,
        },
        {
          provide: getRepositoryToken(Role),
          useValue: mockRoleRepository,
        },
        {
          provide: DataSource,
          useValue: mockDataSource,
        },
      ],
    }).compile();

    service = module.get<AdminUserService>(AdminUserService);
    userRepository = module.get<Repository<User>>(getRepositoryToken(User));
    profileRepository = module.get<Repository<Profile>>(getRepositoryToken(Profile));
    roleRepository = module.get<Repository<Role>>(getRepositoryToken(Role));
    dataSource = module.get<DataSource>(DataSource);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('checkUserExists', () => {
    it('should return true if user with login exists', async () => {
      jest.spyOn(userRepository, 'createQueryBuilder').mockReturnThis();
      jest.spyOn(userRepository, 'createQueryBuilder').mockReturnThis();
      (userRepository.createQueryBuilder as any).mockReturnValueOnce({
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue({ id: 1, login: 'testuser' }),
      });

      const result = await service.checkUserExists('testuser', 'test@example.com');
      expect(result).toBe(true);
    });

    it('should return true if profile with email exists', async () => {
      jest.spyOn(userRepository, 'createQueryBuilder').mockReturnThis();
      (userRepository.createQueryBuilder as any).mockReturnValueOnce({
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(null), // No user found
      });
      jest.spyOn(profileRepository, 'createQueryBuilder').mockReturnThis();
      (profileRepository.createQueryBuilder as any).mockReturnValueOnce({
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue({ id: 1, email: 'test@example.com' }),
      });

      const result = await service.checkUserExists('testuser', 'test@example.com');
      expect(result).toBe(true);
    });

    it('should return false if no user or profile exists', async () => {
      jest.spyOn(userRepository, 'createQueryBuilder').mockReturnThis();
      (userRepository.createQueryBuilder as any).mockReturnValueOnce({
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(null),
      });
      jest.spyOn(profileRepository, 'createQueryBuilder').mockReturnThis();
      (profileRepository.createQueryBuilder as any).mockReturnValueOnce({
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(null),
      });

      const result = await service.checkUserExists('testuser', 'test@example.com');
      expect(result).toBe(false);
    });
  });

  describe('createUser', () => {
    it('should successfully create a user and profile', async () => {
      const createUserDto = {
        login: 'newuser',
        password: 'password123',
        fullName: 'New User',
        email: 'new@example.com',
        phone: '123456789',
        roleName: 'operator',
      };

      const mockRole = { id: 2, name: 'operator' };
      const mockUser = { id: 1, login: 'newuser', passwordHash: 'hashed', roleId: 2 };

      jest.spyOn(roleRepository, 'findOne').mockResolvedValue(mockRole);
      jest.spyOn(dataSource, 'createQueryRunner').mockReturnValue({
        connect: jest.fn(),
        startTransaction: jest.fn(),
        manager: {
          save: jest.fn()
            .mockResolvedValueOnce(mockUser) // First call saves user
            .mockResolvedValue({ id: 1, userId: 1, fullName: 'New User', email: 'new@example.com', phone: '123456789' }), // Second call saves profile
        },
        commitTransaction: jest.fn(),
        rollbackTransaction: jest.fn(),
        release: jest.fn(),
      } as any);

      const result = await service.createUser(createUserDto);
      expect(result).toEqual(mockUser);
    });
  });
});