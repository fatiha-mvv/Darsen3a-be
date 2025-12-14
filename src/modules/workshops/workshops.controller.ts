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
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { WorkshopsService } from './workshops.service';
import { CreateWorkshopDto, UpdateWorkshopDto, EnrollWorkshopDto } from './dto/workshops.dto';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';

@Controller('api/workshops')
export class WorkshopsController {
  constructor(private readonly workshopsService: WorkshopsService) {}

  // ========================================
  // ROUTES PUBLIQUES (sans authentification)
  // ========================================

  /**
   * 🌐 GET /api/workshops/trainer/:idFormateur
   * Récupérer tous les ateliers d'un formateur (PUBLIC)
   */
  @Get('trainer/:idFormateur')
  async findAllByTrainer(@Param('idFormateur') idFormateur: string) {
    return this.workshopsService.findAllByTrainer(parseInt(idFormateur));
  }

  /**
   * 🌐 GET /api/workshops/:id
   * Récupérer les détails d'un atelier (PUBLIC)
   */
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.workshopsService.findOne(parseInt(id));
  }

  // ========================================
  // ROUTES PROTÉGÉES (avec authentification)
  // ========================================

  /**
   * 🔒 POST /api/workshops/:id/enroll
   * Inscription d'un étudiant à un atelier gratuit (PROTÉGÉ - STUDENT UNIQUEMENT)
   */
  @Post(':id/enroll')
  @UseGuards(JwtAuthGuard)
  async enrollStudent(
    @Param('id') id: string,
    @Body() enrollDto: EnrollWorkshopDto,
    @Request() req,
  ) {
    try {
      console.log('📝 ENROLL - req.user:', req.user);
      console.log('📝 ENROLL - body:', enrollDto);

      // ✅ Vérification 1: Utilisateur connecté
      if (!req.user) {
        throw new UnauthorizedException('Vous devez être connecté pour vous inscrire');
      }

      // ✅ Vérification 2: Rôle = apprenant (student)
      const userRole = req.user.role?.toLowerCase();
      console.log('👤 Role:', userRole);

      if (userRole !== 'apprenant') {
        throw new ForbiddenException('Seuls les étudiants peuvent s\'inscrire aux ateliers');
      }

      // ✅ Récupérer l'ID compte depuis le token
      const idCompte = req.user.sub || req.user.id;
      console.log('🔑 ID Compte depuis token:', idCompte);

      if (!idCompte) {
        throw new BadRequestException('ID compte manquant dans le token');
      }

      const workshopId = parseInt(id);
      
      // ✅ IMPORTANT: Le studentId dans le body correspond à id_compte
      // Le service se chargera de récupérer id_student depuis la table student
      const studentIdFromBody = enrollDto.studentId;
      
      console.log('🎯 Appel service avec:', { workshopId, studentIdFromBody, idCompte });

      // ✅ Appel au service avec l'ID du body (qui est en fait id_compte)
      return await this.workshopsService.enrollStudent(workshopId, studentIdFromBody);

    } catch (error: any) {
      console.error('❌ Controller error:', error);
      
      if (error instanceof UnauthorizedException || error instanceof ForbiddenException) {
        throw error;
      }
      
      throw new BadRequestException(error.message || 'Inscription échouée');
    }
  }

  /**
   * 🔒 POST /api/workshops
   * Créer un nouvel atelier (PROTÉGÉ)
   */
  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('image', {
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
          return cb(
            new BadRequestException('Seuls les fichiers image sont autorisés'),
            false,
          );
        }
        cb(null, true);
      },
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB max
      },
    }),
  )
  async create(
    @Body() body: any,
    @Request() req,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    try {
      console.log('👤 req.user:', req.user);
      console.log('🖼️ Image reçue:', image ? {
        originalname: image.originalname,
        mimetype: image.mimetype,
        size: image.size
      } : 'AUCUNE IMAGE');

      const idFormateur = req.user.sub || req.user.id || req.user.id_formateur;
      
      if (!idFormateur) {
        throw new BadRequestException('ID formateur manquant');
      }

      const dto: CreateWorkshopDto = {
        id_formateur: idFormateur,
        id_specialite: parseInt(body.id_specialite),
        titre_atelier: body.titre_atelier,
        description_atelier: body.description_atelier,
        date_debut_atelier: body.date_debut_atelier,
        date_fin_atelier: body.date_fin_atelier,
        adresse_atelier: body.adresse_atelier,
        nombre_place_max: parseInt(body.nombre_place_max),
        niveau_atelier: body.niveau_atelier,
        prix_atelier: parseFloat(body.prix_atelier),
        type_atelier: body.type_atelier,
        date_creation_atelier: body.date_creation_atelier,
      };

      console.log('📝 DTO:', dto);

      return await this.workshopsService.create(dto, image);
    } catch (error: any) {
      console.error('❌ Controller error:', error);
      throw new BadRequestException(error.message || 'Création échouée');
    }
  }

  /**
   * 🔒 PUT /api/workshops/:id
   * Modifier un atelier (PROTÉGÉ)
   */
  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('image', {
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
          return cb(
            new BadRequestException('Seuls les fichiers image sont autorisés'),
            false,
          );
        }
        cb(null, true);
      },
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB max
      },
    }),
  )
  async update(
    @Param('id') id: string,
    @Body() body: any,
    @Request() req,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    try {
      console.log('🔄 UPDATE - req.user:', req.user);
      
      const idFormateur = req.user.sub || req.user.id || req.user.id_formateur;
      
      console.log('🔑 ID Formateur extrait:', idFormateur);
      
      if (!idFormateur) {
        throw new BadRequestException('ID formateur manquant dans le token');
      }

      const dto: UpdateWorkshopDto = {};
      
      if (body.id_specialite) dto.id_specialite = parseInt(body.id_specialite);
      if (body.titre_atelier) dto.titre_atelier = body.titre_atelier;
      if (body.description_atelier) dto.description_atelier = body.description_atelier;
      if (body.date_debut_atelier) dto.date_debut_atelier = body.date_debut_atelier;
      if (body.date_fin_atelier) dto.date_fin_atelier = body.date_fin_atelier;
      if (body.adresse_atelier) dto.adresse_atelier = body.adresse_atelier;
      if (body.nombre_place_max) dto.nombre_place_max = parseInt(body.nombre_place_max);
      if (body.niveau_atelier) dto.niveau_atelier = body.niveau_atelier;
      if (body.prix_atelier) dto.prix_atelier = parseFloat(body.prix_atelier);
      if (body.type_atelier) dto.type_atelier = body.type_atelier;

      return await this.workshopsService.update(parseInt(id), dto, idFormateur, image);
    } catch (error: any) {
      console.error('❌ Controller error:', error);
      throw new BadRequestException(error.message || 'Modification de l\'atelier échouée');
    }
  }

  /**
   * 🔒 DELETE /api/workshops/:id
   * Supprimer un atelier (PROTÉGÉ)
   */
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async remove(@Param('id') id: string, @Request() req) {
    try {
      console.log('🗑️ DELETE - req.user:', req.user);
      
      const idFormateur = req.user.sub || req.user.id || req.user.id_formateur;
      
      console.log('🔑 ID Formateur extrait:', idFormateur);
      
      if (!idFormateur) {
        throw new BadRequestException('ID formateur manquant dans le token');
      }

      return this.workshopsService.remove(parseInt(id), idFormateur);
    } catch (error: any) {
      console.error('❌ Controller error:', error);
      throw new BadRequestException(error.message || 'Suppression de l\'atelier échouée');
    }
  }
}