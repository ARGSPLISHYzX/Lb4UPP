import { Controller, Get, Patch, Body, ValidationPipe } from '@nestjs/common';
import { ProfileService } from '../services/ProfileService';
import { UpdateProfileDto } from '../dto/UpdateProfileDto';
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
    @Body(ValidationPipe) updateProfileDto: UpdateProfileDto,
  ): Promise<Profile> {
    // Захардкодить user_id = 1 как указано в задании
    return this.profileService.update(1, updateProfileDto);
  }
}