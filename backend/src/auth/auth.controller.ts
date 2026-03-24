import { Body, Controller, Post} from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateUserDto } from '../users/dto/user.dto';
import { ApiBearerAuth } from '@nestjs/swagger';


@ApiBearerAuth()
@Controller('auth')
export class AuthController {
    constructor(
        private authService: AuthService,
    ) { }
    @Post('register')
    register(@Body() dto: CreateUserDto) {
        return this.authService.register(dto);
    }
    
    @Post('login')
    login(@Body() dto: CreateUserDto) {
        return this.authService.login(dto);
  }
}
