// src/courses/public-courses.controller.ts
import { Controller, Get, Param, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';

@Controller('api/public/courses')
export class PublicCoursesController {
  private readonly logger = new Logger(PublicCoursesController.name);

  constructor(private readonly supabaseService: SupabaseService) {}

  @Get('formateur/:id')
  async getByTrainer(@Param('id') id: string) {
    const client = this.supabaseService.getClient();
    const idFormateur = parseInt(id, 10);

    if (isNaN(idFormateur)) {
      this.logger.warn(`ID invalide: ${id}`);
      throw new HttpException('ID invalide', HttpStatus.BAD_REQUEST);
    }

    try {
      this.logger.log(`Recherche cours pour formateur ID: ${idFormateur}`);

      const { data, error } = await client
        .from('cours')
        .select(`
          id_cours,
          id_formateur,
          id_specialite,
          titre_cours,
          description_cours,
          niveau_cours,
          prix_cours,
          date_creation_cours,
          type_cours,
          miniature_cours,
          visibilite_cours
        `)
        .eq('id_formateur', idFormateur)
        .eq('visibilite_cours', 'public'); // Optionnel : ne prendre que les publics

      if (error) {
        this.logger.error(`Supabase error: ${error.message}`, error.stack);
        throw new HttpException(`Supabase: ${error.message}`, HttpStatus.INTERNAL_SERVER_ERROR);
      }

      this.logger.log(`Cours trouvés: ${data?.length || 0}`);
      return data || [];

    } catch (err: any) {
      this.logger.error(`Erreur serveur: ${err.message}`, err.stack);
      throw new HttpException('Erreur serveur', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}