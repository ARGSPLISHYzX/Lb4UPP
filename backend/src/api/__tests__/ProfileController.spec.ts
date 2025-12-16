import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProfileController } from '../controllers/ProfileController';
import { ProfileService } from '../services/ProfileService';
import { Profile } from '../models/Profile';

describe('ProfileController', () => {
  let controller: ProfileController;
  let profileService: ProfileService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProfileController],
      providers: [
        ProfileService,
        {
          provide: getRepositoryToken(Profile),
          useClass: Repository,
        },
      ],
    }).compile();

    controller = module.get<ProfileController>(ProfileController);
    profileService = module.get<ProfileService>(ProfileService);
  });

  describe('getCurrentUser', () => {
    it('should return the profile for user id 1', async () => {
      const result: Profile = {
        id: 1,
        userId: 1,
        fullName: 'Test User',
        email: 'test@example.com',
        phone: '123456789',
      } as Profile;
      
      jest.spyOn(profileService, 'findById').mockResolvedValue(result);

      expect(await controller.getCurrentUser()).toBe(result);
    });
  });

  describe('updateProfile', () => {
    it('should update the profile for user id 1', async () => {
      const updateProfileDto = {
        fullName: 'Updated Name',
        email: 'updated@example.com',
        phone: '987654321',
      };
      
      const expectedResult: Profile = {
        id: 1,
        userId: 1,
        ...updateProfileDto,
      } as Profile;
      
      jest.spyOn(profileService, 'update').mockResolvedValue(expectedResult);

      expect(await controller.updateProfile(updateProfileDto)).toBe(expectedResult);
    });

    it('should handle validation errors', async () => {
      const invalidProfileDto = {
        fullName: 123, // Invalid: should be string
        email: 'invalid-email', // Invalid: not a valid email format
        phone: 123, // Invalid: should be string
      };

      // Test that the validation pipe properly rejects invalid data
      await expect(
        controller.updateProfile(invalidProfileDto)
      ).rejects.toThrow();
    });
  });
});