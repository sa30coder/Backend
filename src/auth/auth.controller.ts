import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';


interface AuthenticatedRequest extends Request {
  user: {
    userId: string;
    email: string;
  };
}

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService){}
@Post('/login')
async login(@Body() loginDto: LoginDto){
    return this.authService.login(loginDto.email, loginDto.password);
}
@Get('/me')
@UseGuards(JwtAuthGuard)
async getMe(@Req() req: AuthenticatedRequest) {
  return req.user;
}
    
}
