// src/workshops/public-workshops.controller.ts
import { Controller, Get, Param, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';

@Controller('api/public/workshops')
export class PublicWorkshopsController {
  private readonly logger = new Logger(PublicWorkshopsController.name);

  constructor(private readonly supabaseService: SupabaseService) {}

  @Get('trainer/:id')
  async getByTrainer(@Param('id') id: string) {
    const client = this.supabaseService.getClient();
    const idFormateur = parseInt(id, 10);

    if (isNaN(idFormateur)) {
      this.logger.warn(`ID invalide: ${id}`);
      throw new HttpException('ID invalide', HttpStatus.BAD_REQUEST);
    }

    try {
      this.logger.log(`Recherche ateliers pour formateur ID: ${idFormateur}`);

      const { data, error } = await client
        .from('atelier')
        .select(`
          id_atelier,
          id_formateur,
          id_specialite,
          date_debut_atelier,
          date_fin_atelier,
          adresse_atelier,
          nombre_place_max,
          titre_atelier,
          description_atelier,
          niveau_atelier,
          prix_atelier,
          date_creation_atelier,
          type_atelier,
          image_url
        `)
        .eq('id_formateur', idFormateur)
        .gte('date_debut_atelier', new Date().toISOString().split('T')[0]); // Seulement futurs

      if (error) {
        this.logger.error(`Supabase error: ${error.message}`, error.stack);
        throw new HttpException(`Supabase: ${error.message}`, HttpStatus.INTERNAL_SERVER_ERROR);
      }

      this.logger.log(`Ateliers trouvés: ${data?.length || 0}`);
      return data || [];

    } catch (err: any) {
      this.logger.error(`Erreur serveur: ${err.message}`, err.stack);
      throw new HttpException('Erreur serveur', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}