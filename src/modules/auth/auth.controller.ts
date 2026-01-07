import { Body, Controller, Post, Get, UseGuards, Request, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt.guard';
import { RolesGuard } from './guards/roles.guard';
import { Roles } from './decorators/roles.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  // Route protégée 
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  async getProfile(@Request() req) {
    return {
      user: req.user,
      message: 'Profil récupéré avec succès'
    };
  }

  // Route protégée par rôle - admin uniquement
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get('admin-only')
  async adminOnly(@Request() req) {
    return {
      message: 'Vous êtes admin !',
      user: req.user
    };
  }


@UseGuards(JwtAuthGuard)
  @Get('me/student')
  async getStudentProfile(@Req() req) {
     const idCompte = Number(req.user.sub);
     console.log("on est dans me student")
    return this.authService.getStudentProfile(idCompte);
  }


@UseGuards(JwtAuthGuard)
  @Get('me/trainer')
  async getTrainerProfile(@Req() req) {
      const idCompte = Number(req.user.sub);
    return this.authService.getTrainerProfile(idCompte);
  }
}