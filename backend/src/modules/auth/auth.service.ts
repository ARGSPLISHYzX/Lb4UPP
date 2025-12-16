import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../api/models/User';
import { generateSecret } from '../modules/auth/totp.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async setup2fa(userId: number): Promise<string> {
    const secret = generateSecret();
    
    await this.userRepository.update(userId, { twoFaSecret: secret });
    
    // Generate the otpauth URL for QR code
    const otpauthUrl = `otpauth://totp/WarehouseApp:${userId}?secret=${secret}&issuer=WarehouseApp`;
    
    return otpauthUrl;
  }

  async login(login: string, password: string) {
    const user = await this.userRepository.findOne({ where: { login } });
    
    if (user && await bcrypt.compare(password, user.passwordHash)) {
      // Generate access token (4 hours)
      const accessToken = this.jwtService.sign(
        { userId: user.id, login: user.login },
        { expiresIn: '4h', secret: process.env.JWT_SECRET || 'defaultSecret' }
      );

      // Generate refresh token (7 days)
      const refreshToken = this.jwtService.sign(
        { userId: user.id },
        { expiresIn: '7d', secret: process.env.JWT_REFRESH_SECRET || 'defaultRefreshSecret' }
      );

      // Hash and store the refresh token
      const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
      await this.userRepository.update(user.id, { 
        refresh_token_hash: refreshTokenHash 
      });

      return {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          login: user.login,
        }
      };
    }

    return null;
  }

  decodeRefreshToken(refreshToken: string) {
    return this.jwtService.decode(refreshToken) as { userId: number };
  }

  async findUserById(userId: number) {
    return await this.userRepository.findOne({ where: { id: userId } });
  }

  generateAccessToken(user: User) {
    return this.jwtService.sign(
      { userId: user.id, login: user.login },
      { expiresIn: '4h', secret: process.env.JWT_SECRET || 'defaultSecret' }
    );
  }

  generateRefreshToken(user: User) {
    return this.jwtService.sign(
      { userId: user.id },
      { expiresIn: '7d', secret: process.env.JWT_REFRESH_SECRET || 'defaultRefreshSecret' }
    );
  }

  async updateRefreshToken(userId: number, refreshTokenHash: string) {
    await this.userRepository.update(userId, { refresh_token_hash: refreshTokenHash });
  }
}