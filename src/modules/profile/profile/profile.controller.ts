import { Controller, Get, Put, Body, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { SupabaseService } from '../../../supabase/supabase.service';

interface ProfileData {
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  ville: string;
  specialitePrincipale: string;
  autreSpecialite: string;
  autresSpecialites: string[];
  anneesExperience: number;
  biographie: string;
  typeFormateur: string;
  facebook: string;
  instagram: string;
  jourMeeting: string;
  heureMeeting: string;
  typeMeeting: string; // Added typeMeeting
}

@Controller('api/profile')
export class ProfileController {
  private readonly logger = new Logger(ProfileController.name);

  constructor(private readonly supabaseService: SupabaseService) {}

  // 🔹 Récupération du profil formateur
  @Get()
  async getProfile(): Promise<ProfileData> {
    const client = this.supabaseService.getClient();
    const testUserId = 16; // À remplacer par l’ID dynamique plus tard

    // Récupération du formateur
    const { data: formateurData, error: formateurError } = await client
      .from('formateur')
      .select(`
        id_formateur,
        id_compte,
        nom_formateur,
        prenom_formateur,
        ville_formateur,
        specialite_principale,
        annees_experience,
        type_formateur,
        biographie_artisanale
      `)
      .eq('id_compte', testUserId)
      .maybeSingle();

    if (formateurError) {
      throw new HttpException('Erreur lors de la récupération du profil formateur', HttpStatus.INTERNAL_SERVER_ERROR);
    }

    if (!formateurData) {
      throw new HttpException('Profil formateur non trouvé', HttpStatus.NOT_FOUND);
    }

    // Email et username
    const { data: compteData, error: compteError } = await client
      .from('compte')
      .select('email, username')
      .eq('id_compte', testUserId)
      .maybeSingle();

    if (compteError) {
      throw new HttpException('Erreur lors de la récupération de l’email et username', HttpStatus.INTERNAL_SERVER_ERROR);
    }

    // Spécialité principale : récupérer l’ID depuis le nom stocké
    let specialitePrincipaleId = '';
    if (formateurData.specialite_principale) {
      const { data: specialiteData, error: specialiteError } = await client
        .from('specialite')
        .select('id_specialite')
        .eq('intitule_specialite', formateurData.specialite_principale.trim())
        .maybeSingle();

      if (specialiteError) {
        throw new HttpException('Erreur lors de la récupération de la spécialité principale', HttpStatus.INTERNAL_SERVER_ERROR);
      }

      specialitePrincipaleId = specialiteData?.id_specialite?.toString() || '';
    }

    // Autres spécialités
    const { data: specialitesData, error: specialitesError } = await client
      .from('formateur_specialite')
      .select('id_specialite')
      .eq('id_formateur', formateurData.id_formateur);

    if (specialitesError) {
      throw new HttpException('Erreur lors de la récupération des autres spécialités', HttpStatus.INTERNAL_SERVER_ERROR);
    }

    const autresSpecialites = specialitesData?.map((s) => s.id_specialite.toString()) || [];

    // Réseaux sociaux
    const { data: reseauSocialData, error: reseauSocialError } = await client
      .from('reseau_social')
      .select('nom_reseau_social, url_reseau_social')
      .eq('id_formateur', formateurData.id_formateur);

    if (reseauSocialError) {
      throw new HttpException('Erreur lors de la récupération des réseaux sociaux', HttpStatus.INTERNAL_SERVER_ERROR);
    }

    const facebook = reseauSocialData?.find((r) => r.nom_reseau_social.toLowerCase() === 'facebook')?.url_reseau_social || '';
    const instagram = reseauSocialData?.find((r) => r.nom_reseau_social.toLowerCase() === 'instagram')?.url_reseau_social || '';

    // Meeting
    const { data: meetingData, error: meetingError } = await client
      .from('meeting')
      .select('date_meeting, id_heure_meeting, type_meeting')
      .eq('id_formateur', formateurData.id_formateur)
      .order('date_meeting', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (meetingError) {
      throw new HttpException('Erreur lors de la récupération du meeting', HttpStatus.INTERNAL_SERVER_ERROR);
    }

    let jourMeeting = '';
    let heureMeeting = '';
    let typeMeeting = '';
    if (meetingData) {
      const date = new Date(meetingData.date_meeting);
      jourMeeting = !isNaN(date.getTime()) ? date.toLocaleDateString('fr-FR', { weekday: 'long' }) : '';
      heureMeeting = meetingData.id_heure_meeting?.toString() || '';
      typeMeeting = meetingData.type_meeting || '';
    }

    // Résultat final
    return {
      email: compteData?.email || '',
      username: compteData?.username || '',
      firstName: formateurData.prenom_formateur,
      lastName: formateurData.nom_formateur,
      ville: formateurData.ville_formateur,
      specialitePrincipale: specialitePrincipaleId,
      autreSpecialite: formateurData.specialite_principale === 'Autre' ? formateurData.specialite_principale : '',
      autresSpecialites,
      anneesExperience: formateurData.annees_experience,
      biographie: formateurData.biographie_artisanale || '',
      typeFormateur: formateurData.type_formateur,
      facebook,
      instagram,
      jourMeeting,
      heureMeeting,
      typeMeeting, // Added typeMeeting
    };
  }

  // 🔸 Mise à jour du profil
  @Put()
  async updateProfile(@Body() updateData: ProfileData): Promise<{ success: boolean; message: string }> {
    const client = this.supabaseService.getClient();
    const testUserId = 16; // À remplacer par l’ID dynamique plus tard

    // Récupération du formateur
    const { data: formateurData, error: formateurError } = await client
      .from('formateur')
      .select('id_formateur')
      .eq('id_compte', testUserId)
      .maybeSingle();

    if (formateurError || !formateurData) {
      throw new HttpException('Formateur non trouvé', HttpStatus.NOT_FOUND);
    }

    const idFormateur = formateurData.id_formateur;

    // Validation du typeMeeting
    if (updateData.typeMeeting && !['videoconference', 'whatsapp'].includes(updateData.typeMeeting)) {
      throw new HttpException('Type de meeting invalide. Valeurs autorisées: videoconference, whatsapp.', HttpStatus.BAD_REQUEST);
    }

    // Mise à jour de l’email et username
    const { error: compteError } = await client
      .from('compte')
      .update({ email: updateData.email, username: updateData.username })
      .eq('id_compte', testUserId);
    if (compteError) throw new HttpException('Erreur lors de la mise à jour de l’email et username', HttpStatus.INTERNAL_SERVER_ERROR);

    // 🔹 Récupérer le bon libellé de la spécialité principale avant enregistrement
    let specialitePrincipaleValue = '';
    if (updateData.specialitePrincipale === 'Autre') {
      specialitePrincipaleValue = updateData.autreSpecialite || 'Autre';
    } else if (!isNaN(Number(updateData.specialitePrincipale))) {
      const { data: specialiteData, error: specialiteError } = await client
        .from('specialite')
        .select('intitule_specialite')
        .eq('id_specialite', parseInt(updateData.specialitePrincipale))
        .maybeSingle();

      if (specialiteError) {
        throw new HttpException('Erreur lors de la récupération du libellé de la spécialité principale', HttpStatus.INTERNAL_SERVER_ERROR);
      }

      specialitePrincipaleValue = specialiteData?.intitule_specialite || '';
    } else {
      specialitePrincipaleValue = updateData.specialitePrincipale;
    }

    // Mise à jour du formateur
    const { error: formateurUpdateError } = await client
      .from('formateur')
      .update({
        prenom_formateur: updateData.firstName,
        nom_formateur: updateData.lastName,
        ville_formateur: updateData.ville,
        specialite_principale: specialitePrincipaleValue,
        annees_experience: updateData.anneesExperience,
        type_formateur: updateData.typeFormateur,
        biographie_artisanale: updateData.biographie,
      })
      .eq('id_formateur', idFormateur);

    if (formateurUpdateError) {
      throw new HttpException('Erreur lors de la mise à jour du formateur', HttpStatus.INTERNAL_SERVER_ERROR);
    }

    // Mise à jour des réseaux sociaux
    const { error: reseauSocialError } = await client
      .from('reseau_social')
      .upsert(
        [
          { id_formateur: idFormateur, nom_reseau_social: 'facebook', url_reseau_social: updateData.facebook || '' },
          { id_formateur: idFormateur, nom_reseau_social: 'instagram', url_reseau_social: updateData.instagram || '' },
        ],
        { onConflict: 'id_formateur,nom_reseau_social' }
      );

    if (reseauSocialError) {
      throw new HttpException('Erreur lors de la mise à jour des réseaux sociaux', HttpStatus.INTERNAL_SERVER_ERROR);
    }

    // Mise à jour des autres spécialités
    await client.from('formateur_specialite').delete().eq('id_formateur', idFormateur);
    if (updateData.autresSpecialites?.length > 0) {
      const specialitesToAdd = updateData.autresSpecialites.map((id) => ({
        id_formateur: idFormateur,
        id_specialite: parseInt(id),
      }));

      const { error: specialiteLinkError } = await client.from('formateur_specialite').insert(specialitesToAdd);
      if (specialiteLinkError) {
        throw new HttpException('Erreur lors de la mise à jour des spécialités', HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }

    // Mise à jour du meeting
    if (updateData.jourMeeting && updateData.heureMeeting && updateData.typeMeeting) {
      const dayMap: { [key: string]: number } = {
        Lundi: 1,
        Mardi: 2,
        Mercredi: 3,
        Jeudi: 4,
        Vendredi: 5,
        Samedi: 6,
        Dimanche: 0,
      };
      const today = new Date();
      const targetDay = dayMap[updateData.jourMeeting] || 0;
      let dateMeeting = new Date(today);
      dateMeeting.setDate(today.getDate() + ((targetDay - today.getDay() + 7) % 7));
      if (dateMeeting <= today) dateMeeting.setDate(dateMeeting.getDate() + 7);

      // Vérifier si un meeting existe déjà
      const { data: existingMeeting, error: meetingFetchError } = await client
        .from('meeting')
        .select('id_meeting')
        .eq('id_formateur', idFormateur)
        .order('date_meeting', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (meetingFetchError) {
        throw new HttpException('Erreur lors de la vérification du meeting existant', HttpStatus.INTERNAL_SERVER_ERROR);
      }

      if (existingMeeting) {
        // Mettre à jour le meeting existant
        const { error: meetingUpdateError } = await client
          .from('meeting')
          .update({
            date_meeting: dateMeeting.toISOString().split('T')[0],
            id_heure_meeting: parseInt(updateData.heureMeeting),
            type_meeting: updateData.typeMeeting,
          })
          .eq('id_meeting', existingMeeting.id_meeting);

        if (meetingUpdateError) {
          throw new HttpException('Erreur lors de la mise à jour du meeting', HttpStatus.INTERNAL_SERVER_ERROR);
        }
      } else {
        // Insérer un nouveau meeting si aucun n'existe
        const { error: meetingInsertError } = await client
          .from('meeting')
          .insert({
            id_meeting: Date.now(),
            id_formateur: idFormateur,
            id_heure_meeting: parseInt(updateData.heureMeeting),
            type_meeting: updateData.typeMeeting,
            date_meeting: dateMeeting.toISOString().split('T')[0],
          });

        if (meetingInsertError) {
          throw new HttpException('Erreur lors de la création du meeting', HttpStatus.INTERNAL_SERVER_ERROR);
        }
      }
    }

    return { success: true, message: 'Profil mis à jour avec succès !' };
  }
}
