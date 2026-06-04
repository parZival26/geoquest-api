import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import * as bycrypt from 'bcryptjs';
import { UsersService } from 'src/users/users.service';
import { RegisterDto } from './dto/register.dto';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  constructor(
    private readonly userService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string) {
    const user = await this.userService.findByEmail(email);
    if (!user) {
      return null;
    }

    const isPasswordValid = await bycrypt.compare(password, user.password);
    if (user && isPasswordValid) {
      const { password, ...result } = user;

      return result;
    }

    return null;
  }

  login(email: string, userId: string) {
    const payload = { email, sub: userId };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }

  async register(registerDto: RegisterDto) {
    const existingUser = await this.userService.findByEmail(registerDto.email);
    if (existingUser) {
      throw new BadRequestException('Email already in use');
    }

    const user = await this.userService.create({
      ...registerDto,
      password: await bycrypt.hash(registerDto.password, 10),
    });

    const { password, ...result } = user;

    return result;
  }

  async getProfile(userId: string) {
    const user = await this.userService.findOne(userId);
    if (!user) {
      throw new BadRequestException('User not found');
    }

    const { password, ...result } = user;

    return result;
  }
}
