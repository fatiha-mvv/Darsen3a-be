// import { 
//   Controller, 
//   Post, 
//   Get, 
//   Put,
//   Param,
//   UseInterceptors, 
//   Query, 
//   BadRequestException,
//   UploadedFiles,
//   Req,
//   Delete,
//   ParseFloatPipe,
//   DefaultValuePipe
// } from '@nestjs/common';
// import { AnyFilesInterceptor } from '@nestjs/platform-express';
// import { EbookService } from './ebook.service';
// import { CreateEbookDto } from './dto/create-ebook.dto';

// @Controller('api/ebooks')
// export class EbookController {
//   constructor(private readonly ebookService: EbookService) {}

//   @Post()
//   @UseInterceptors(AnyFilesInterceptor())
//   async createEbook(
//     @Req() req: any,
//     @UploadedFiles() files: Express.Multer.File[],
//   ) {
//     try {
//       console.log('Request body:', req.body);
//       console.log('Files received:', files?.map(f => ({ fieldname: f.fieldname, originalname: f.originalname })));
      
//       const createEbookDto: CreateEbookDto = {
//         id_formateur: req.body.id_formateur,
//         id_specialite: req.body.id_specialite,
//         titre_ebook: req.body.titre_ebook,
//         description_ebook: req.body.description_ebook,
//         langue_ebook: req.body.langue_ebook,
//         date_publication_ebook: req.body.date_publication_ebook,
//         nombre_page_ebook: req.body.nombre_page_ebook,
//         format_ebook: req.body.format_ebook,
//         taille_ebook: req.body.taille_ebook,
//         type_ebook: req.body.type_ebook,
//         prix_ebook: req.body.type_ebook === 'payant' ? parseFloat(req.body.prix_ebook) || 0 : 0,
//         niveau_ebook: req.body.niveau_ebook,
//       };

//       console.log('DTO created:', createEbookDto);
      
//       const miniatureFile = files?.find(f => f.fieldname === 'miniature_ebook');
//       const ebookFile = files?.find(f => f.fieldname === 'ebook_file');

//       console.log('Miniature file:', miniatureFile?.originalname);
//       console.log('Ebook file:', ebookFile?.originalname);

//       if (!miniatureFile) {
//         throw new BadRequestException('La miniature est requise');
//       }

//       if (!ebookFile) {
//         throw new BadRequestException('Le fichier e-book est requis');
//       }

//       const result = await this.ebookService.createEbook(
//         createEbookDto, 
//         miniatureFile, 
//         ebookFile
//       );

//       return {
//         success: true,
//         message: 'E-book créé avec succès',
//         data: result
//       };
//     } catch (error) {
//       console.error('Controller error:', error);
//       throw new BadRequestException(error.message);
//     }
//   }

//   @Put(':id')
//   @UseInterceptors(AnyFilesInterceptor())
//   async updateEbook(
//     @Param('id') id: string,
//     @Req() req: any,
//     @UploadedFiles() files: Express.Multer.File[],
//   ) {
//     try {
//       console.log('Update Request - ID:', id);
//       console.log('Update Request body:', req.body);
//       console.log('Update Files received:', files?.map(f => ({ fieldname: f.fieldname, originalname: f.originalname })));
      
//       const updateEbookDto: CreateEbookDto = {
//         id_formateur: req.body.id_formateur,
//         id_specialite: req.body.id_specialite,
//         titre_ebook: req.body.titre_ebook,
//         description_ebook: req.body.description_ebook,
//         langue_ebook: req.body.langue_ebook,
//         date_publication_ebook: req.body.date_publication_ebook,
//         nombre_page_ebook: req.body.nombre_page_ebook,
//         format_ebook: req.body.format_ebook,
//         taille_ebook: req.body.taille_ebook,
//         type_ebook: req.body.type_ebook,
//         prix_ebook: req.body.type_ebook === 'payant' ? parseFloat(req.body.prix_ebook) || 0 : 0,
//         niveau_ebook: req.body.niveau_ebook,
//       };

//       console.log('Update DTO created:', updateEbookDto);
      
//       const miniatureFile = files?.find(f => f.fieldname === 'miniature_ebook');
//       const ebookFile = files?.find(f => f.fieldname === 'ebook_file');

//       console.log('Update Miniature file:', miniatureFile?.originalname || 'No new file');
//       console.log('Update Ebook file:', ebookFile?.originalname || 'No new file');

//       const result = await this.ebookService.updateEbook(
//         parseInt(id, 10),
//         updateEbookDto, 
//         miniatureFile, 
//         ebookFile
//       );

//       return {
//         success: true,
//         message: 'E-book mis à jour avec succès',
//         data: result
//       };
//     } catch (error) {
//       console.error('Update Controller error:', error);
//       throw new BadRequestException(error.message);
//     }
//   }

//   @Get(':id')
//   async getEbookById(
//     @Param('id') id: string,
//     @Query('formateurId') formateurId?: string
//   ) {
//     try {
//       const ebookId = parseInt(id, 10);
//       const userId = formateurId ? parseInt(formateurId, 10) : undefined;
      
//       if (!userId) {
//         throw new BadRequestException('formateurId est requis');
//       }

//       const ebook = await this.ebookService.getEbookByIdAndUser(ebookId, userId);
      
//       if (!ebook) {
//         throw new BadRequestException('E-book non trouvé ou accès non autorisé');
//       }

//       return {
//         success: true,
//         data: ebook
//       };
//     } catch (error) {
//       throw new BadRequestException(error.message);
//     }
//   }

//   @Get()
//   async getEbooks(@Query('formateurId') formateurId?: string) {
//     try {
//       const id = formateurId ? parseInt(formateurId, 10) : undefined;
//       const ebooks = await this.ebookService.getEbooks(id);
//       return { ebooks };
//     } catch (error) {
//       throw new BadRequestException(error.message);
//     }
//   }

//   @Delete(':id')
//   async deleteEbook(
//     @Param('id') id: string,
//     @Query('formateurId') formateurId?: string
//   ) {
//     try {
//       const ebookId = parseInt(id, 10);
//       const userId = formateurId ? parseInt(formateurId, 10) : undefined;

//       if (!userId) {
//         throw new BadRequestException('formateurId est requis');
//       }

//       const result = await this.ebookService.deleteEbook(ebookId, userId);

//       return {
//         success: true,
//         message: 'E-book supprimé avec succès',
//         data: result
//       };
//     } catch (error) {
//       console.error('Delete Controller error:', error);
//       throw new BadRequestException(error.message);
//     }
//   }
// }




import { 
  Controller, 
  Post, 
  Get, 
  Put,
  Param,
  UseInterceptors, 
  Query, 
  BadRequestException,
  UploadedFiles,
  Req,
  Delete,
  ParseFloatPipe,
  DefaultValuePipe,
  UseGuards,
  UnauthorizedException
} from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { EbookService } from './ebook.service';
import { CreateEbookDto } from './dto/create-ebook.dto';

@Controller('api/ebooks')
export class EbookController {
  constructor(private readonly ebookService: EbookService) {}

  @Post()
  @UseInterceptors(AnyFilesInterceptor())
  async createEbook(
    @Req() req: any,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    try {
      console.log('Request body:', req.body);
      console.log('Files received:', files?.map(f => ({ fieldname: f.fieldname, originalname: f.originalname })));
      
      const createEbookDto: CreateEbookDto = {
        id_formateur: req.body.id_formateur,
        id_specialite: req.body.id_specialite,
        titre_ebook: req.body.titre_ebook,
        description_ebook: req.body.description_ebook,
        langue_ebook: req.body.langue_ebook,
        date_publication_ebook: req.body.date_publication_ebook,
        nombre_page_ebook: req.body.nombre_page_ebook,
        format_ebook: req.body.format_ebook,
        taille_ebook: req.body.taille_ebook,
        type_ebook: req.body.type_ebook,
        prix_ebook: req.body.type_ebook === 'payant' ? parseFloat(req.body.prix_ebook) || 0 : 0,
        niveau_ebook: req.body.niveau_ebook,
      };

      console.log('DTO created:', createEbookDto);
      
      const miniatureFile = files?.find(f => f.fieldname === 'miniature_ebook');
      const ebookFile = files?.find(f => f.fieldname === 'ebook_file');

      console.log('Miniature file:', miniatureFile?.originalname);
      console.log('Ebook file:', ebookFile?.originalname);

      if (!miniatureFile) {
        throw new BadRequestException('La miniature est requise');
      }

      if (!ebookFile) {
        throw new BadRequestException('Le fichier e-book est requis');
      }

      const result = await this.ebookService.createEbook(
        createEbookDto, 
        miniatureFile, 
        ebookFile
      );

      return {
        success: true,
        message: 'E-book créé avec succès',
        data: result
      };
    } catch (error) {
      console.error('Controller error:', error);
      throw new BadRequestException(error.message);
    }
  }

  @Put(':id')
  @UseInterceptors(AnyFilesInterceptor())
  async updateEbook(
    @Param('id') id: string,
    @Req() req: any,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    try {
      console.log('Update Request - ID:', id);
      console.log('Update Request body:', req.body);
      console.log('Update Files received:', files?.map(f => ({ fieldname: f.fieldname, originalname: f.originalname })));
      
      const updateEbookDto: CreateEbookDto = {
        id_formateur: req.body.id_formateur,
        id_specialite: req.body.id_specialite,
        titre_ebook: req.body.titre_ebook,
        description_ebook: req.body.description_ebook,
        langue_ebook: req.body.langue_ebook,
        date_publication_ebook: req.body.date_publication_ebook,
        nombre_page_ebook: req.body.nombre_page_ebook,
        format_ebook: req.body.format_ebook,
        taille_ebook: req.body.taille_ebook,
        type_ebook: req.body.type_ebook,
        prix_ebook: req.body.type_ebook === 'payant' ? parseFloat(req.body.prix_ebook) || 0 : 0,
        niveau_ebook: req.body.niveau_ebook,
      };

      console.log('Update DTO created:', updateEbookDto);
      
      const miniatureFile = files?.find(f => f.fieldname === 'miniature_ebook');
      const ebookFile = files?.find(f => f.fieldname === 'ebook_file');

      console.log('Update Miniature file:', miniatureFile?.originalname || 'No new file');
      console.log('Update Ebook file:', ebookFile?.originalname || 'No new file');

      const result = await this.ebookService.updateEbook(
        parseInt(id, 10),
        updateEbookDto, 
        miniatureFile, 
        ebookFile
      );

      return {
        success: true,
        message: 'E-book mis à jour avec succès',
        data: result
      };
    } catch (error) {
      console.error('Update Controller error:', error);
      throw new BadRequestException(error.message);
    }
  }

  @Get(':id')
  async getEbookById(
    @Param('id') id: string,
    @Query('formateurId') formateurId?: string
  ) {
    try {
      const ebookId = parseInt(id, 10);
      const userId = formateurId ? parseInt(formateurId, 10) : undefined;
      
      if (!userId) {
        throw new BadRequestException('formateurId est requis');
      }

      const ebook = await this.ebookService.getEbookByIdAndUser(ebookId, userId);
      
      if (!ebook) {
        throw new BadRequestException('E-book non trouvé ou accès non autorisé');
      }

      return {
        success: true,
        data: ebook
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get()
  async getEbooks(@Query('formateurId') formateurId?: string) {
    try {
      const id = formateurId ? parseInt(formateurId, 10) : undefined;
      const ebooks = await this.ebookService.getEbooks(id);
      return { ebooks };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Delete(':id')
  async deleteEbook(
    @Param('id') id: string,
    @Query('formateurId') formateurId?: string
  ) {
    try {
      const ebookId = parseInt(id, 10);
      const userId = formateurId ? parseInt(formateurId, 10) : undefined;

      if (!userId) {
        throw new BadRequestException('formateurId est requis');
      }

      const result = await this.ebookService.deleteEbook(ebookId, userId);

      return {
        success: true,
        message: 'E-book supprimé avec succès',
        data: result
      };
    } catch (error) {
      console.error('Delete Controller error:', error);
      throw new BadRequestException(error.message);
    }
  }

  // NOUVEAU: Endpoint pour téléchargement sécurisé (ebooks gratuits uniquement)
  @Post(':id/download')
  async downloadFreeEbook(
    @Param('id') id: string,
    @Req() req: any,
  ) {
    try {
      // Récupérer le token depuis les headers
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new UnauthorizedException('Token d\'authentification manquant');
      }

      const token = authHeader.substring(7);
      
      // Récupérer studentId depuis le body
      const { studentId } = req.body;
      if (!studentId) {
        throw new BadRequestException('studentId est requis');
      }

      const ebookId = parseInt(id, 10);
      const parsedStudentId = parseInt(studentId, 10);

      if (isNaN(ebookId) || isNaN(parsedStudentId)) {
        throw new BadRequestException('IDs invalides');
      }

      const result = await this.ebookService.downloadFreeEbook(
        ebookId,
        parsedStudentId,
        token
      );

      return {
        success: true,
        message: 'Téléchargement autorisé',
        data: result
      };
    } catch (error) {
      console.error('Download Controller error:', error);
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new BadRequestException(error.message);
    }
  }
}