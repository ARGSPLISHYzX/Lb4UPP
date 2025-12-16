import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Profile } from '../models/Profile';
import { UpdateProfileDto } from '../dto/UpdateProfileDto';

@Injectable()
export class ProfileService {
  constructor(
    @InjectRepository(Profile)
    private profileRepository: Repository<Profile>,
  ) {}

  async findById(id: number): Promise<Profile> {
    return await this.profileRepository.findOne({ where: { userId: id } });
  }

  async update(id: number, updateProfileDto: UpdateProfileDto): Promise<Profile> {
    await this.profileRepository.update({ userId: id }, updateProfileDto);
    return await this.profileRepository.findOne({ where: { userId: id } });
  }
}