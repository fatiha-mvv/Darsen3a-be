// src/profile/public-profile.controller.ts
import { Controller, Get, Param, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service'; // Ajuste le chemin

@Controller('api/public/profile')
export class PublicProfileController {
  private readonly logger = new Logger(PublicProfileController.name);

  constructor(private readonly supabaseService: SupabaseService) {}

  @Get(':id')
  async getPublicProfile(@Param('id') id: string) {
    try {
      this.logger.log(`Requête pour formateur ID: ${id}`);
      const client = this.supabaseService.getClient();
      const idFormateur = parseInt(id, 10);

      if (isNaN(idFormateur)) {
        throw new HttpException('ID invalide', HttpStatus.BAD_REQUEST);
      }

      // 1. Récupérer le formateur
      const { data: formateur, error: formateurError } = await client
        .from('formateur')
        .select(`
          id_formateur,
          prenom_formateur,
          nom_formateur,
          ville_formateur,
          specialite_principale,
          annees_experience,
          biographie_artisanale,
          type_formateur,
          id_compte
        `)
        .eq('id_formateur', idFormateur)
        .single();

      if (formateurError || !formateur) {
        this.logger.warn(`Formateur ${idFormateur} non trouvé`);
        throw new HttpException('Formateur non trouvé', HttpStatus.NOT_FOUND);
      }

      // 2. Username depuis compte
      const { data: compte, error: compteError } = await client
        .from('compte')
        .select('username')
        .eq('id_compte', formateur.id_compte)
        .single();

      if (compteError) {
        this.logger.error(`Erreur compte pour formateur ${idFormateur}: ${compteError.message}`);
      }

      // 3. Réseaux sociaux
      const { data: reseaux, error: reseauxError } = await client
        .from('reseau_social')
        .select('nom_reseau_social, url_reseau_social')
        .eq('id_formateur', idFormateur);

      if (reseauxError) {
        this.logger.error(`Erreur réseaux sociaux: ${reseauxError.message}`);
      }

      const facebook = reseaux?.find(r => r.nom_reseau_social.toLowerCase() === 'facebook')?.url_reseau_social || '';
      const instagram = reseaux?.find(r => r.nom_reseau_social.toLowerCase() === 'instagram')?.url_reseau_social || '';

      // 4. Spécialité principale (libellé)
      let specialitePrincipale = formateur.specialite_principale;
      if (formateur.specialite_principale && formateur.specialite_principale !== 'Autre') {
        const { data: spec, error: specError } = await client
          .from('specialite')
          .select('intitule_specialite')
          .eq('id_specialite', formateur.specialite_principale)
          .single();

        if (specError) {
          this.logger.warn(`Spécialité non trouvée: ${specError.message}`);
        } else {
          specialitePrincipale = spec.intitule_specialite;
        }
      }

      const result = {
        firstName: formateur.prenom_formateur || '',
        lastName: formateur.nom_formateur || '',
        username: compte?.username || `artisan-${idFormateur}`,
        ville: formateur.ville_formateur || '',
        specialitePrincipale,
        anneesExperience: formateur.annees_experience || 0,
        biographie: formateur.biographie_artisanale || '',
        facebook,
        instagram,
      };

      this.logger.log(`Profil public chargé pour ${idFormateur}`);
      return result;

    } catch (error) {
      this.logger.error(`Erreur getPublicProfile(${id}): ${error.message}`);
      throw error;
    }
  }
}