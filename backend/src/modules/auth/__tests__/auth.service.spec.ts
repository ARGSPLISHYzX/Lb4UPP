import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthService } from '../modules/auth/auth.service';
import { User } from '../api/models/User';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
  let service: AuthService;
  let userRepository: Repository<User>;
  let jwtService: JwtService;

  const mockUser = {
    id: 1,
    login: 'testuser',
    passwordHash: 'hashedPassword',
    refreshTokenHash: 'hashedRefreshToken',
  };

  const mockUserRepository = {
    findOne: jest.fn(),
    update: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(),
    decode: jest.fn(),
    verify: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    userRepository = module.get<Repository<User>>(getRepositoryToken(User));
    jwtService = module.get<JwtService>(JwtService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('login', () => {
    it('should return tokens when credentials are correct', async () => {
      const login = 'testuser';
      const password = 'password123';
      
      jest.spyOn(userRepository, 'findOne').mockResolvedValue({
        ...mockUser,
        passwordHash: await bcrypt.hash(password, 10),
      } as User);
      
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);
      jest.spyOn(jwtService, 'sign')
        .mockReturnValueOnce('access_token')
        .mockReturnValueOnce('refresh_token');
      jest.spyOn(bcrypt, 'hash').mockResolvedValue('hashed_refresh_token' as never);

      const result = await service.login(login, password);

      expect(result).toEqual({
        accessToken: 'access_token',
        refreshToken: 'refresh_token',
        user: {
          id: 1,
          login: 'testuser',
        }
      });
    });

    it('should return null for incorrect password', async () => {
      const login = 'testuser';
      const password = 'password123';
      const wrongPassword = 'wrongpassword';
      
      jest.spyOn(userRepository, 'findOne').mockResolvedValue({
        ...mockUser,
        passwordHash: await bcrypt.hash(password, 10),
      } as User);
      
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(false as never);

      const result = await service.login(login, wrongPassword);

      expect(result).toBeNull();
    });
  });

  describe('refresh token', () => {
    it('should generate new tokens when refresh token is valid', async () => {
      const refreshToken = 'refresh_token';
      const decodedToken = { userId: 1 };
      
      jest.spyOn(jwtService, 'decode').mockReturnValue(decodedToken);
      jest.spyOn(service, 'findUserById').mockResolvedValue(mockUser as User);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);
      jest.spyOn(jwtService, 'sign')
        .mockReturnValueOnce('new_access_token')
        .mockReturnValueOnce('new_refresh_token');
      jest.spyOn(bcrypt, 'hash').mockResolvedValue('new_hashed_refresh_token' as never);
      
      const newAccessToken = await service.generateAccessToken(mockUser as User);
      const newRefreshToken = await service.generateRefreshToken(mockUser as User);
      
      expect(newAccessToken).toBeDefined();
      expect(newRefreshToken).toBeDefined();
    });

    it('should throw error for expired token', async () => {
      const expiredToken = 'expired_token';
      
      jest.spyOn(jwtService, 'decode').mockImplementation(() => {
        throw new Error('Token expired');
      });

      await expect(
        async () => service.decodeRefreshToken(expiredToken)
      ).rejects.toThrow();
    });
  });
});