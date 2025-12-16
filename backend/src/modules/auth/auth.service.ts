import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../api/models/User';
import { generateSecret } from '../modules/auth/totp.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async setup2fa(userId: number): Promise<string> {
    const secret = generateSecret();
    
    await this.userRepository.update(userId, { twoFaSecret: secret });
    
    // Generate the otpauth URL for QR code
    const otpauthUrl = `otpauth://totp/WarehouseApp:${userId}?secret=${secret}&issuer=WarehouseApp`;
    
    return otpauthUrl;
  }
}