import { Controller, Get, Patch, Body } from '@nestjs/common';
import { ProfileService } from '../services/ProfileService';
import { ZodValidationPipe } from '../pipes/ZodValidationPipe';
import { UpdateProfileSchema } from '../validation/validationSchemas';
import { Profile } from '../models/Profile';

@Controller('api')
export class ProfileController {
  constructor(
    private readonly profileService: ProfileService,
  ) {}

  @Get('users/me')
  async getCurrentUser(): Promise<Profile> {
    // Захардкодить user_id = 1 как указано в задании
    return this.profileService.findById(1);
  }

  @Patch('profile')
  async updateProfile(
    @Body(new ZodValidationPipe(UpdateProfileSchema)) updateProfileDto: any,
  ): Promise<Profile> {
    // Захардкодить user_id = 1 как указано в задании
    return this.profileService.update(1, updateProfileDto);
  }
}