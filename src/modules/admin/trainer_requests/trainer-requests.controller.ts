import { Controller, Get, Post, Param, Body, UseGuards } from '@nestjs/common';
import { TrainerRequestsService } from './trainer-requests.service';
import { JwtAuthGuard } from '../../auth/guards/jwt.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { ScheduleMeetingDto } from './dto/schedule-meeting.dto';
import { ValidateTrainerDto } from './dto/validate-trainer.dto';
import { Trainer } from '../interfaces/trainer.interface';




@Controller('admin')
export class TrainerRequestsController {
  constructor(private trainerRequestService: TrainerRequestsService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get('pending-trainers')
 async getPendingTrainers(): Promise<Trainer[]> {
  return this.trainerRequestService.getPendingTrainers();
}


  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post('validate-trainer/:formateurId')
  async validateTrainer(@Param('formateurId') formateurId: number, @Body() dto: ValidateTrainerDto) {
    return this.trainerRequestService.validateTrainer(formateurId, dto);
  }


  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get('meeting-details/:formateurId')
  async getMeetingDetails(@Param('formateurId') formateurId: number) {
    return this.trainerRequestService.getMeetingDetails(formateurId);
  }


  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post('send-meeting-email-and-update-status/:formateurId')
  async confirmAndScheduleMeeting(
    @Param('formateurId') formateurId: number, 
    @Body() meeting: any) {
    return this.trainerRequestService.sendMeetingEmailAndUpdateStatus(formateurId, meeting);
  }


  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post('update-trainer-status/:formateurId')
  async updateTrainerStatus(
    @Param('formateurId') formateurId: number, 
    @Body() dto: { status: string }
  ) {
    return this.trainerRequestService.updateTrainerStatus(formateurId, dto.status);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get('scheduled-trainers')
  async getScheduledTrainers(): Promise<Trainer[]> {
    return this.trainerRequestService.getScheduledTrainers();
  }
}