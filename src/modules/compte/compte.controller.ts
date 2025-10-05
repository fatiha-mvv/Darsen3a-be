import { Body, Controller, Get, Post } from '@nestjs/common';
import { CompteService } from './compte.service';
import { CreateCompteDto } from './dto/create-admin.dto';

@Controller('compte')
export class CompteController {
  constructor(private readonly compteService: CompteService) {}

  @Post()
  async create(@Body() dto: CreateCompteDto) {
    return this.compteService.create(dto);
  }

  @Get()
  async findAll() {
    return this.compteService.findAll();
  }
}
