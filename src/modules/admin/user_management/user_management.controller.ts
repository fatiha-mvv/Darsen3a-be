import { Controller, Get, Post, Param, Body, UseGuards } from '@nestjs/common';
import { UserManagementService } from './user_management.service';
import { JwtAuthGuard } from '../../auth/guards/jwt.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
@Controller('admin')
export class UserManagementController {
  constructor(private userManagementService: UserManagementService) {}

  // Dans admin.controller.ts
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Get('users')
async getAllUsers() {
  return this.userManagementService.getAllUsers();
}

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Post('users/:userId/status')
async updateUserStatus(
  @Param('userId') userId: number,
  @Body() dto: { status: string }
) {
  return this.userManagementService.updateUserStatus(userId, dto.status);
}

}