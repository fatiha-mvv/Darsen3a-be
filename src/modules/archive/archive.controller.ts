import { Body, Controller, Get, Post } from '@nestjs/common';
import { ArchiveService } from './archive.service';
import { CreateArchiveDto } from './dto/create-archive.dto';

@Controller('archive')
export class ArchiveController {
  constructor(private readonly archiveService: ArchiveService) {}

  @Post()
  async create(@Body() dto: CreateArchiveDto) {
    return this.archiveService.createArchive(dto);
  }

  @Get()
  async findAll() {
    return this.archiveService.getAll();
  }
}
