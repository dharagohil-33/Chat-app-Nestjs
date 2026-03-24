import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt/dist/jwt.service';
import { CreateUserDto } from '../users/dto/user.dto';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}
  async login(data) {
    const user = await this.usersService.findByEmail(data.
      email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const isMatch = await this.usersService.comparePassword(data.password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }
      const payload = { email: user.email, sub: user.id || user._id };
    return {
      access_token: this.jwtService.sign(payload),
      userId: user._id || user.id,
      name: user.name,
    };
  }

  async register(createUserDto: CreateUserDto) {
    const hashPassword = await bcrypt.hash(createUserDto.password, 10);
    return this .usersService.create({ ...createUserDto, password: hashPassword });
  }
}
