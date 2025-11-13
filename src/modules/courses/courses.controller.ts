// src/courses/courses.controller.ts
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CoursesService } from './courses.service';
import { CreateCourseDto, UpdateCourseDto } from './dto/courses.dto';
import { PublicOrJwtGuard } from '../auth/guards/public-or-jwt.guard';
import { Public } from '../auth/decorators/public.decorator';

@Controller('api/courses')
@UseGuards(PublicOrJwtGuard) // Remplace JwtAuthGuard
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('image', {
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
          return cb(new BadRequestException('Seuls les fichiers image sont autorisés'), false);
        }
        cb(null, true);
      },
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async create(
    @Body() body: any,
    @Request() req,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    const idFormateur = req.user?.sub || req.user?.id || req.user?.id_formateur;
    if (!idFormateur) throw new BadRequestException('ID formateur manquant');

    const dto: CreateCourseDto = {
      id_formateur: idFormateur,
      id_specialite: parseInt(body.id_specialite),
      titre_cours: body.titre_cours,
      description_cours: body.description_cours,
      niveau_cours: body.niveau_cours,
      prix_cours: parseFloat(body.prix_cours),
      type_cours: body.type_cours,
      visibilite_cours: body.visibilite_cours,
      date_creation_cours: body.date_creation_cours,
    };

    return await this.coursesService.create(dto, image);
  }

  @Get('formateur/:idFormateur')
  async findAllByTrainer(@Param('idFormateur') idFormateur: string) {
    return this.coursesService.findAllByTrainer(parseInt(idFormateur));
  }

  @Get(':id')
  @Public() // Autorisé sans token
  async findOne(@Param('id') id: string) {
    return this.coursesService.findOne(parseInt(id));
  }

  @Put(':id')
  @UseInterceptors(
    FileInterceptor('image', {
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
          return cb(new BadRequestException('Seuls les fichiers image sont autorisés'), false);
        }
        cb(null, true);
      },
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async update(
    @Param('id') id: string,
    @Body() body: any,
    @Request() req,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    const idFormateur = req.user?.sub || req.user?.id || req.user?.id_formateur;
    if (!idFormateur) throw new BadRequestException('ID formateur manquant dans le token');

    const dto: UpdateCourseDto = {};
    if (body.id_specialite) dto.id_specialite = parseInt(body.id_specialite);
    if (body.titre_cours) dto.titre_cours = body.titre_cours;
    if (body.description_cours) dto.description_cours = body.description_cours;
    if (body.niveau_cours) dto.niveau_cours = body.niveau_cours;
    if (body.prix_cours) dto.prix_cours = parseFloat(body.prix_cours);
    if (body.type_cours) dto.type_cours = body.type_cours;
    if (body.visibilite_cours) dto.visibilite_cours = body.visibilite_cours;

    return await this.coursesService.update(parseInt(id), dto, idFormateur, image);
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Request() req) {
    const idFormateur = req.user?.sub || req.user?.id || req.user?.id_formateur;
    if (!idFormateur) throw new BadRequestException('ID formateur manquant dans le token');
    return this.coursesService.remove(parseInt(id), idFormateur);
  }

  // === DOCUMENTS ===
  @Post(':id/documents')
  @UseInterceptors(
    FileInterceptor('document', {
      fileFilter: (req, file, cb) => {
        const allowed = /\.(pdf|docx|doc|pptx|txt|zip|mp4|mp3|jpg|png)$/i;
        if (!allowed.test(file.originalname)) {
          return cb(
            new BadRequestException(
              'Formats autorisés : PDF, DOCX, PPTX, TXT, ZIP, MP4, MP3, JPG, PNG',
            ),
            false,
          );
        }
        cb(null, true);
      },
      limits: { fileSize: 100 * 1024 * 1024 },
    }),
  )
  async uploadDocument(
    @Param('id') courseId: string,
    @UploadedFile() file: Express.Multer.File,
    @Request() req,
  ) {
    if (!file) throw new BadRequestException('Fichier manquant');
    const idFormateur = req.user?.sub || req.user?.id || req.user?.id_formateur;
    if (!idFormateur) throw new BadRequestException('ID formateur manquant');
    return this.coursesService.uploadDocument(parseInt(courseId), file, idFormateur);
  }

  @Get(':id/documents')
  @Public() // Autorisé sans token
  async getDocuments(@Param('id') courseId: string) {
    return this.coursesService.getDocuments(parseInt(courseId));
  }

  @Delete(':courseId/documents/:docId')
  async deleteDocument(
    @Param('courseId') courseId: string,
    @Param('docId') docId: string,
    @Request() req,
  ) {
    const idFormateur = req.user?.sub || req.user?.id || req.user?.id_formateur;
    return this.coursesService.deleteDocument(parseInt(courseId), parseInt(docId), idFormateur);
  }
}