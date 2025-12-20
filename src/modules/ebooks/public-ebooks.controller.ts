// src/ebooks/public-ebooks.controller.ts
import { Controller, Get, Query, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';

@Controller('api/public/ebooks')
export class PublicEbooksController {
  private readonly logger = new Logger(PublicEbooksController.name);

  constructor(private readonly supabaseService: SupabaseService) {}

  @Get()
  async getByTrainer(@Query('formateurId') formateurId: string) {
    const client = this.supabaseService.getClient();
    const idFormateur = parseInt(formateurId, 10);

    if (isNaN(idFormateur)) {
      this.logger.warn(`formateurId manquant ou invalide: ${formateurId}`);
      throw new HttpException('formateurId requis', HttpStatus.BAD_REQUEST);
    }

    try {
      this.logger.log(`Recherche ebooks pour formateur ID: ${idFormateur}`);

      const { data, error } = await client
        .from('ebook')
        .select(`
          id_ebook,
          id_formateur,
          id_specialite,
          titre_ebook,
          description_ebook,
          langue_ebook,
          date_publication_ebook,
          nombre_page_ebook,
          format_ebook,
          taille_ebook,
          miniature_ebook,
          ebook_file,
          prix_ebook,
          type_ebook,
          niveau_ebook
        `)
        .eq('id_formateur', idFormateur);

      if (error) {
        this.logger.error(`Supabase error: ${error.message}`, error.stack);
        throw new HttpException(`Supabase: ${error.message}`, HttpStatus.INTERNAL_SERVER_ERROR);
      }

      this.logger.log(`Ebooks trouvés: ${data?.length || 0}`);
      return { ebooks: data || [] };

    } catch (err: any) {
      this.logger.error(`Erreur serveur: ${err.message}`, err.stack);
      throw new HttpException('Erreur serveur', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}