import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { User } from '../models/User';
import { Profile } from '../models/Profile';
import * as bcrypt from 'bcrypt';

export interface CreateUserDto {
  login: string;
  password: string;
  fullName: string;
  email: string;
  phone: string;
  roleName: string;
}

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

  async createUser(createUserDto: CreateUserDto): Promise<User> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Hash the password
      const saltRounds = 10;
      const passwordHash = await bcrypt.hash(createUserDto.password, saltRounds);

      // Find the role based on the name
      // For now, we'll assume role ID 2 is for operator (we might need to create roles in the DB)
      // In a real implementation, we would fetch the actual role by name
      const roleId = 2; // Default to operator role

      // Create user
      const user = new User();
      user.login = createUserDto.login;
      user.passwordHash = passwordHash;
      user.roleId = roleId;

      const savedUser = await queryRunner.manager.save(user);

      await queryRunner.commitTransaction();
      return savedUser;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}