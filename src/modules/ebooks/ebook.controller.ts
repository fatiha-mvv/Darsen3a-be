import { 
  Controller, 
  Post, 
  Get, 
  UseInterceptors, 
  Query, 
  BadRequestException,
  UploadedFiles,
  Req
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
    @Req() req: any, // Utilisez any au lieu de Request
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    try {
      console.log('Request body:', req.body);
      console.log('Files received:', files?.map(f => ({ fieldname: f.fieldname, originalname: f.originalname })));
      
      // Créer le DTO depuis le body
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
      };

      console.log('DTO created:', createEbookDto);
      
      // Trouver les fichiers par fieldname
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
}


