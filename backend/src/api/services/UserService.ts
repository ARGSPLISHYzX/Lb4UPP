import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../models/User';

export interface CreateUserInput {
  fullName: string;
  email: string;
  role: string;
  status: string;
}

export interface UpdateUserInput {
  fullName?: string;
  email?: string;
  role?: string;
  status?: string;
}

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async findAll(): Promise<User[]> {
    return await this.userRepository.find({
      select: ['id', 'fullName', 'email', 'role', 'status'], // Only return basic fields
    });
  }

  async findById(id: number): Promise<User | null> {
    return await this.userRepository.findOne({ where: { id } });
  }

  async create(userData: CreateUserInput): Promise<User> {
    const existingUser = await this.userRepository.findOne({ 
      where: { email: userData.email } 
    });
    
    if (existingUser) {
      throw new Error(`User with email ${userData.email} already exists`);
    }

    const user = new User();
    user.fullName = userData.fullName;
    user.email = userData.email;
    user.role = userData.role;
    user.status = userData.status;

    return await this.userRepository.save(user);
  }

  async update(id: number, userData: UpdateUserInput): Promise<User | null> {
    const user = await this.findById(id);
    if (!user) {
      return null;
    }

    // Update the user properties if they're provided
    if (userData.fullName !== undefined) {
      user.fullName = userData.fullName;
    }
    if (userData.email !== undefined) {
      user.email = userData.email;
    }
    if (userData.role !== undefined) {
      user.role = userData.role;
    }
    if (userData.status !== undefined) {
      user.status = userData.status;
    }

    return await this.userRepository.save(user);
  }

  async delete(id: number): Promise<boolean> {
    const user = await this.findById(id);
    if (!user) {
      return false;
    }

    await this.userRepository.remove(user);
    return true;
  }
}