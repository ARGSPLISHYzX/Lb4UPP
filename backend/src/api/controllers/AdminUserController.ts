import { Controller, Post, Body } from '@nestjs/common';
import { AdminUserService, CreateUserDto } from '../services/AdminUserService';
import { JwtService } from '@nestjs/jwt';

@Controller('api/admin/users')
export class AdminUserController {
  constructor(
    private readonly adminUserService: AdminUserService,
    private readonly jwtService: JwtService,
  ) {}

  @Post()
  async createUser(@Body() createUserDto: CreateUserDto) {
    // Check if user already exists
    const exists = await this.adminUserService.checkUserExists(
      createUserDto.login,
      createUserDto.email
    );

    if (exists) {
      throw new Error('User with this login or email already exists');
    }

    // Create the user
    const user = await this.adminUserService.createUser(createUserDto);

    // Generate a temporary JWT for first login (valid for 1 hour)
    const payload = { sub: user.id, login: user.login };
    const token = this.jwtService.sign(payload, { expiresIn: '1h' });

    return {
      message: 'User created',
      firstLoginLink: `/auth/first-login?token=${token}`,
    };
  }
}