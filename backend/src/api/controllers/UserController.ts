import { Controller, Get, Post, Put, Delete, Param, Body, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { UserService } from '../services/UserService';
import { AdminGuard } from '../guards/AdminGuard';
import { User } from '../models/User';

export interface CreateUserDto {
  fullName: string;
  email: string;
  role: string; // 'admin', 'operator', 'manager'
  status: string; // 'active', 'inactive'
}

export interface UpdateUserDto {
  fullName?: string;
  email?: string;
  role?: string;
  status?: string;
}

@Controller('api/users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  @UseGuards(AdminGuard) // Apply admin guard to protect this endpoint
  async getAllUsers(): Promise<User[]> {
    return await this.userService.findAll();
  }

  @Get(':id')
  @UseGuards(AdminGuard) // Apply admin guard to protect this endpoint
  async getUserById(@Param('id') id: string): Promise<User> {
    const userId = parseInt(id, 10);
    if (isNaN(userId)) {
      throw new Error('Invalid user ID');
    }
    
    const user = await this.userService.findById(userId);
    if (!user) {
      throw new Error(`User with ID ${userId} not found`);
    }
    
    return user;
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(AdminGuard) // Apply admin guard to protect this endpoint
  async createUser(@Body() createUserDto: CreateUserDto): Promise<User> {
    // Validate role
    const validRoles = ['admin', 'operator', 'manager'];
    if (!validRoles.includes(createUserDto.role)) {
      throw new Error(`Invalid role: ${createUserDto.role}. Valid roles: ${validRoles.join(', ')}`);
    }
    
    if (!['active', 'inactive'].includes(createUserDto.status)) {
      throw new Error(`Invalid status: ${createUserDto.status}. Valid statuses: active, inactive`);
    }

    return await this.userService.create({
      fullName: createUserDto.fullName,
      email: createUserDto.email,
      role: createUserDto.role,
      status: createUserDto.status,
    });
  }

  @Put(':id')
  @UseGuards(AdminGuard) // Apply admin guard to protect this endpoint
  async updateUser(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto): Promise<User> {
    const userId = parseInt(id, 10);
    if (isNaN(userId)) {
      throw new Error('Invalid user ID');
    }
    
    // Validate role if provided
    if (updateUserDto.role) {
      const validRoles = ['admin', 'operator', 'manager'];
      if (!validRoles.includes(updateUserDto.role)) {
        throw new Error(`Invalid role: ${updateUserDto.role}. Valid roles: ${validRoles.join(', ')}`);
      }
    }
    
    // Validate status if provided
    if (updateUserDto.status && !['active', 'inactive'].includes(updateUserDto.status)) {
      throw new Error(`Invalid status: ${updateUserDto.status}. Valid statuses: active, inactive`);
    }

    const updatedUser = await this.userService.update(userId, updateUserDto);
    if (!updatedUser) {
      throw new Error(`User with ID ${userId} not found`);
    }
    
    return updatedUser;
  }

  @Delete(':id')
  @UseGuards(AdminGuard) // Apply admin guard to protect this endpoint
  async deleteUser(@Param('id') id: string): Promise<void> {
    const userId = parseInt(id, 10);
    if (isNaN(userId)) {
      throw new Error('Invalid user ID');
    }
    
    const deleted = await this.userService.delete(userId);
    if (!deleted) {
      throw new Error(`User with ID ${userId} not found`);
    }
  }
}