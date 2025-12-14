import {  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  HttpException,
  HttpStatus, } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';

// interface Specialite {
//   id_specialite: number;
//   intitule_specialite: string;
// }
export interface Specialite {
  id_specialite: number;
  intitule_specialite: string;
  description_specialite: string;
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
        .select('id_specialite, intitule_specialite,description_specialite')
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

  /* =========================
     POST (CREATE)
     ========================= */
  @Post()
  async createSpecialite(
    @Body()
    body: {
      intitule_specialite: string;
      description_specialite: string;
    }
  ): Promise<Specialite> {
    const client = this.supabaseService.getClient();

    const { data, error } = await client
      .from('specialite')
      .insert({
        intitule_specialite: body.intitule_specialite,
        description_specialite: body.description_specialite,
      })
      .select()
      .single();

    if (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }

    return data;
  }

  /* =========================
     PUT (UPDATE)
     ========================= */
  @Put(':id')
  async updateSpecialite(
    @Param('id') id: number,
    @Body()
    body: {
      intitule_specialite: string;
      description_specialite: string;
    }
  ): Promise<Specialite> {
    const client = this.supabaseService.getClient();

    const { data, error } = await client
      .from('specialite')
      .update({
        intitule_specialite: body.intitule_specialite,
        description_specialite: body.description_specialite,
      })
      .eq('id_specialite', id)
      .select()
      .single();

    if (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }

    return data;
  }

  /* =========================
     DELETE
     ========================= */
  @Delete(':id')
  async deleteSpecialite(
    @Param('id') id: number
  ): Promise<{ message: string }> {
    const client = this.supabaseService.getClient();

    const { error } = await client
      .from('specialite')
      .delete()
      .eq('id_specialite', id);

    if (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }

    return { message: 'Spécialité supprimée avec succès' };
  }
}
