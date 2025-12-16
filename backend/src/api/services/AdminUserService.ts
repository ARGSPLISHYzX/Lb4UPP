import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { User } from '../models/User';
import { Profile } from '../models/Profile';

@Injectable()
export class AdminUserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Profile)
    private profileRepository: Repository<Profile>,
    private dataSource: DataSource,
  ) {}

  async checkUserExists(login: string, email: string): Promise<boolean> {
    // Check if user with this login already exists
    const existingUser = await this.userRepository.createQueryBuilder('user')
      .where('user.login = :login', { login })
      .getOne();

    if (existingUser) {
      return true;
    }

    // Check if profile with this email already exists
    const existingProfile = await this.profileRepository.createQueryBuilder('profile')
      .where('profile.email = :email', { email })
      .getOne();

    return !!existingProfile;
  }
}