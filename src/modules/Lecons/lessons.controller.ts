// import {
//   Controller,
//   Get,
//   Post,
//   Body,
//   Patch,
//   Param,
//   Delete,
//   UseGuards,
//   UseInterceptors,
//   UploadedFile,
//   ParseFilePipe,
//   MaxFileSizeValidator,
//   FileTypeValidator,
// } from '@nestjs/common';
// import { FileInterceptor } from '@nestjs/platform-express';
// import { LessonsService } from './lessons.service';
// import { CreateLessonDto } from './dto/create-lesson.dto';
// import { UpdateLessonDto } from './dto/update-lesson.dto';
// import { JwtAuthGuard } from '../auth/guards/jwt.guard';

// @Controller('api/trainer/lessons') // ✅ Correction de la route
// //@UseGuards(JwtAuthGuard)
// export class LessonsController {
//   constructor(private readonly lessonsService: LessonsService) {}

//   @Post()
//   @UseInterceptors(FileInterceptor('video'))
//   create(
//     @Body() createLessonDto: CreateLessonDto,
//     @UploadedFile(
//       new ParseFilePipe({
//         validators: [
//           new MaxFileSizeValidator({ maxSize: 500 * 1024 * 1024 }),
//           new FileTypeValidator({ fileType: /(mp4|avi|mov|mkv|webm)$/ }),
//         ],
//         fileIsRequired: false, // ⚠️ Considérez de mettre true si la vidéo est obligatoire
//       }),
//     )
//     video?: Express.Multer.File,
//   ) {
//     console.log('🎬 CONTROLLER - Received createLessonDto:', createLessonDto);
//     console.log('🎬 CONTROLLER - Received video file:', video ? {
//       originalname: video.originalname,
//       mimetype: video.mimetype,
//       size: video.size,
//     } : 'No video');

//     return this.lessonsService.create(createLessonDto, video);
//   }

//   @Get()
//   findAll() {
//     return this.lessonsService.findAll();
//   }

//   @Get('course/:id_cours')
//   findByCourse(@Param('id_cours') id_cours: string) {
//     return this.lessonsService.findByCourse(+id_cours);
//   }

//   @Get(':id_video')
//   findOne(@Param('id_video') id_video: string) {
//     return this.lessonsService.findOne(+id_video);
//   }

//   @Patch(':id_video')
//   @UseInterceptors(FileInterceptor('video'))
//   update(
//     @Param('id_video') id_video: string,
//     @Body() updateLessonDto: UpdateLessonDto,
//     @UploadedFile(
//       new ParseFilePipe({
//         validators: [
//           new MaxFileSizeValidator({ maxSize: 500 * 1024 * 1024 }),
//           new FileTypeValidator({ fileType: /(mp4|avi|mov|mkv|webm)$/ }),
//         ],
//         fileIsRequired: false,
//       }),
//     )
//     video?: Express.Multer.File,
//   ) {
//     return this.lessonsService.update(+id_video, updateLessonDto, video);
//   }

//   @Delete(':id_video')
//   remove(@Param('id_video') id_video: string) {
//     return this.lessonsService.remove(+id_video);
//   }
// }





// src/lessons/lessons.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { LessonsService } from './lessons.service';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';
import { PublicOrJwtGuard } from '../auth/guards/public-or-jwt.guard';
import { Public } from '../auth/decorators/public.decorator';

@Controller('api/trainer/lessons')
@UseGuards(PublicOrJwtGuard)
export class LessonsController {
  constructor(private readonly lessonsService: LessonsService) {}

  @Post()
  @UseInterceptors(FileInterceptor('video'))
  create(
    @Body() createLessonDto: CreateLessonDto,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 500 * 1024 * 1024 }),
          new FileTypeValidator({ fileType: /(mp4|avi|mov|mkv|webm)$/ }),
        ],
        fileIsRequired: false,
      }),
    )
    video?: Express.Multer.File,
  ) {
    return this.lessonsService.create(createLessonDto, video);
  }

  @Get()
  findAll() {
    return this.lessonsService.findAll();
  }

  @Get('course/:id_cours')
  @Public() // Autorisé sans token
  findByCourse(@Param('id_cours') id_cours: string) {
    return this.lessonsService.findByCourse(+id_cours);
  }

  @Get(':id_video')
  findOne(@Param('id_video') id_video: string) {
    return this.lessonsService.findOne(+id_video);
  }

  @Patch(':id_video')
  @UseInterceptors(FileInterceptor('video'))
  update(
    @Param('id_video') id_video: string,
    @Body() updateLessonDto: UpdateLessonDto,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 500 * 1024 * 1024 }),
          new FileTypeValidator({ fileType: /(mp4|avi|mov|mkv|webm)$/ }),
        ],
        fileIsRequired: false,
      }),
    )
    video?: Express.Multer.File,
  ) {
    return this.lessonsService.update(+id_video, updateLessonDto, video);
  }

  @Delete(':id_video')
  remove(@Param('id_video') id_video: string) {
    return this.lessonsService.remove(+id_video);
  }
}