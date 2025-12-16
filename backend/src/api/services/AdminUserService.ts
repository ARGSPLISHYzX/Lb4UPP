import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { User } from '../models/User';
import { Profile } from '../models/Profile';
import { Role } from '../models/Role';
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
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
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
      const role = await this.roleRepository.findOne({
        where: { name: createUserDto.roleName }
      });

      if (!role) {
        throw new BadRequestException(`Role ${createUserDto.roleName} does not exist`);
      }

      // Create user
      const user = new User();
      user.login = createUserDto.login;
      user.passwordHash = passwordHash;
      user.roleId = role.id;

      const savedUser = await queryRunner.manager.save(user);

      // Create profile
      const profile = new Profile();
      profile.userId = savedUser.id;
      profile.fullName = createUserDto.fullName;
      profile.email = createUserDto.email;
      profile.phone = createUserDto.phone;

      await queryRunner.manager.save(profile);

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