// src/modules/admin/profile_admin/profile_admin.controller.ts
import {
  Controller,
  Get,
  Put,
  Post,
  Body,
  UseGuards,
  Request,
  UsePipes,
  ValidationPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ProfileAdminService } from './profile_admin.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { JwtAuthGuard } from '../../../modules/auth/guards/jwt.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';

@Controller('admin/profile')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class ProfileAdminController {
  constructor(private readonly profileAdminService: ProfileAdminService) {}

  /**
   * Récupère le profil de l'administrateur
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  async getProfile(@Request() req) {
    const userId = req.user.sub;
    return await this.profileAdminService.getProfile(userId);
  }

  /**
   * Met à jour le profil de l'administrateur
   */
  @Put()
  @UsePipes(new ValidationPipe({ whitelist: true }))
  @HttpCode(HttpStatus.OK)
  async updateProfile(@Request() req, @Body() updateDto: UpdateProfileDto) {
    const userId = req.user.sub;
    return await this.profileAdminService.updateProfile(userId, updateDto);
  }

  /**
   * Change le mot de passe de l'administrateur
   */
  @Put('password')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  @HttpCode(HttpStatus.OK)
  async changePassword(@Request() req, @Body() passwordDto: ChangePasswordDto) {
    const userId = req.user.sub;
    return await this.profileAdminService.changePassword(userId, passwordDto);
  }

  /**
   * Vérifie la force d'un mot de passe
   */
  @Post('password/strength')
  @HttpCode(HttpStatus.OK)
  async checkPasswordStrength(@Body('password') password: string) {
    return await this.profileAdminService.checkPasswordStrength(password);
  }
}