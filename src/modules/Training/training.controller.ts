import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { TrainingService } from './training.service';

@Controller('training')
export class TrainingController {
  constructor(private readonly trainingService: TrainingService) {}

  @Get('ateliers')
  getAllAteliers() {
    return this.trainingService.getAllAteliers();
  }

  @Get('cours')
  getAllCours() {
    return this.trainingService.getAllCours();
  }

    @Get('ebooks')
    getAllEbooks() {
      return this.trainingService.getAllEbooks();
    }
}