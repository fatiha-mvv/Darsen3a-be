import { Controller, Get, HttpException, HttpStatus } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';

interface Specialite {
  id_specialite: number;
  intitule_specialite: string;
}

@Controller('api/specialites') // This creates the route /api/specialites
export class SpecialitesController {
  constructor(private readonly supabaseService: SupabaseService) {}

  @Get()
  async getSpecialites(): Promise<Specialite[]> {
    try {
      const client = this.supabaseService.getClient();
      const { data, error } = await client
        .from('specialite')
        .select('id_specialite, intitule_specialite')
        .order('intitule_specialite', { ascending: true });

      if (error) {
        throw new HttpException(
          `Erreur lors de la récupération des spécialités: ${error.message}`,
          HttpStatus.INTERNAL_SERVER_ERROR
        );
      }

      return data || [];
    } catch (error) {
      throw new HttpException(
        error.message || 'Erreur serveur',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}