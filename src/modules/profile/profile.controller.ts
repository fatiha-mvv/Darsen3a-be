// import { Controller, Get } from '@nestjs/common';
// import { SupabaseService } from '../../supabase/supabase.service';

// interface ProfileData {
//   email: string;
//   firstName: string;
//   lastName: string;
//   ville: string;
//   specialitePrincipale: string; // id_specialite
//   autreSpecialite: string;
//   autresSpecialites: string[];   // array of id_specialite
//   anneesExperience: number;
//   biographie: string;
//   typeFormateur: string;
//   facebook: string;
//   instagram: string;
//   jourMeeting: string;
//   heureMeeting: string;
// }

// @Controller('api/profile')
// export class ProfileController {
//   constructor(private readonly supabaseService: SupabaseService) {}

//   @Get()
//   async getProfile(): Promise<ProfileData> {
//     const client = this.supabaseService.getClient();
//     const testUserId = 1; // ID_COMPTE pour tests

//     // Fetch formateur
//     const { data: formateurData, error: formateurError } = await client
//       .from('formateur')
//       .select(`
//         id_formateur,
//         id_compte,
//         nom_formateur,
//         prenom_formateur,
//         ville_formateur,
//         specialite_principale,
//         annees_experience,
//         type_formateur,
//         biographie_artisanale
//       `)
//       .eq('id_compte', testUserId)
//       .single();

//     if (formateurError) throw formateurError;
//     if (!formateurData) throw new Error('Profil formateur non trouvé');

//     // Fetch email
//     const { data: compteData, error: compteError } = await client
//       .from('compte')
//       .select('email')
//       .eq('id_compte', testUserId)
//       .single();

//     if (compteError) throw compteError;

//     // Fetch specialite_principale id
//     let specialitePrincipaleId = '';
//     if (formateurData.specialite_principale) {
//       const { data: specialiteData, error: specialiteError } = await client
//         .from('specialite')
//         .select('id_specialite')
//         .eq('intitule_specialite', formateurData.specialite_principale.trim())
//         .single();
//       if (specialiteError) throw specialiteError;
//       specialitePrincipaleId = specialiteData?.id_specialite.toString() || '';
//     }

//     // Fetch autresSpecialites ids
//     const { data: specialitesData, error: specialitesError } = await client
//       .from('formateur_specialite')
//       .select('id_specialite')
//       .eq('id_formateur', formateurData.id_formateur);

//     if (specialitesError) throw specialitesError;

//     const autresSpecialites = specialitesData?.map(item => item.id_specialite.toString()) || [];

//     // Fetch social media
//     const { data: reseauSocialData, error: reseauSocialError } = await client
//       .from('reseau_social')
//       .select('nom_reseau_social, url_reseau_social')
//       .eq('id_formateur', formateurData.id_formateur);

//     if (reseauSocialError) throw reseauSocialError;

//     const facebook = reseauSocialData.find(
//       rs => rs.nom_reseau_social.toLowerCase() === 'facebook'
//     )?.url_reseau_social || '';

//     const instagram = reseauSocialData.find(
//       rs => rs.nom_reseau_social.toLowerCase() === 'instagram'
//     )?.url_reseau_social || '';

//     // Fetch meeting details
//     const { data: meetingData, error: meetingError } = await client
//       .from('meeting')
//       .select('date_meeting, id_heure_meeting')
//       .eq('id_formateur', formateurData.id_formateur)
//       .order('date_meeting', { ascending: false })
//       .limit(1)
//       .single();

//     if (meetingError && meetingError.code !== 'PGRST116') throw meetingError;

//     let jourMeeting = '';
//     if (meetingData?.date_meeting) {
//       const date = new Date(meetingData.date_meeting);
//       jourMeeting = !isNaN(date.getTime()) ? date.toISOString().split('T')[0] : '';
//     }

//     const heureMeeting = meetingData?.id_heure_meeting
//       ? meetingData.id_heure_meeting.toString()
//       : '';

//     return {
//       email: compteData.email || '',
//       firstName: formateurData.prenom_formateur,
//       lastName: formateurData.nom_formateur,
//       ville: formateurData.ville_formateur,
//       specialitePrincipale: specialitePrincipaleId,
//       autreSpecialite:
//         formateurData.specialite_principale === 'Autre' ? 'Autre' : '',
//       autresSpecialites,
//       anneesExperience: formateurData.annees_experience,
//       biographie: formateurData.biographie_artisanale || '',
//       typeFormateur: formateurData.type_formateur,
//       facebook,
//       instagram,
//       jourMeeting,
//       heureMeeting,
//     };
//   }
// }



//=================================================================================================================

// import { Controller, Get, Put, Body, HttpException, HttpStatus } from '@nestjs/common';
// import { SupabaseService } from '../../supabase/supabase.service';
// import { Logger } from '@nestjs/common';

// interface ProfileData {
//   email: string;
//   firstName: string;
//   lastName: string;
//   ville: string;
//   specialitePrincipale: string;
//   autreSpecialite: string;
//   autresSpecialites: string[];
//   anneesExperience: number;
//   biographie: string;
//   typeFormateur: string;
//   facebook: string;
//   instagram: string;
//   jourMeeting: string;
//   heureMeeting: string;
// }

// @Controller('api/profile')
// export class ProfileController {
//   private readonly logger = new Logger(ProfileController.name);

//   constructor(private readonly supabaseService: SupabaseService) {}

//   @Get()
//   async getProfile(): Promise<ProfileData> {
//     const client = this.supabaseService.getClient();
//     const testUserId = 1; // à remplacer par l’ID utilisateur dynamique plus tard

//     // 🔹 Récupérer le formateur
//     const { data: formateurData, error: formateurError } = await client
//       .from('formateur')
//       .select(`
//         id_formateur,
//         id_compte,
//         nom_formateur,
//         prenom_formateur,
//         ville_formateur,
//         specialite_principale,
//         annees_experience,
//         type_formateur,
//         biographie_artisanale
//       `)
//       .eq('id_compte', testUserId)
//       .maybeSingle();

//     if (formateurError) {
//       throw new HttpException(
//         'Erreur lors de la récupération du profil formateur',
//         HttpStatus.INTERNAL_SERVER_ERROR,
//       );
//     }

//     if (!formateurData) {
//       throw new HttpException('Profil formateur non trouvé', HttpStatus.NOT_FOUND);
//     }

//     // 🔹 Email
//     const { data: compteData, error: compteError } = await client
//       .from('compte')
//       .select('email')
//       .eq('id_compte', testUserId)
//       .maybeSingle();

//     if (compteError) {
//       throw new HttpException(
//         'Erreur lors de la récupération de l’email',
//         HttpStatus.INTERNAL_SERVER_ERROR,
//       );
//     }

//     // 🔹 Spécialité principale
//     let specialitePrincipaleId = '';
//     if (formateurData.specialite_principale) {
//       const { data: specialiteData, error: specialiteError } = await client
//         .from('specialite')
//         .select('id_specialite')
//         .eq('intitule_specialite', formateurData.specialite_principale.trim())
//         .maybeSingle();

//       if (specialiteError) {
//         throw new HttpException(
//           'Erreur lors de la récupération de la spécialité principale',
//           HttpStatus.INTERNAL_SERVER_ERROR,
//         );
//       }

//       specialitePrincipaleId = specialiteData?.id_specialite?.toString() || '';
//     }

//     // 🔹 Autres spécialités
//     const { data: specialitesData, error: specialitesError } = await client
//       .from('formateur_specialite')
//       .select('id_specialite')
//       .eq('id_formateur', formateurData.id_formateur);

//     if (specialitesError) {
//       throw new HttpException(
//         'Erreur lors de la récupération des autres spécialités',
//         HttpStatus.INTERNAL_SERVER_ERROR,
//       );
//     }

//     const autresSpecialites = specialitesData?.map((s) => s.id_specialite.toString()) || [];

//     // 🔹 Réseaux sociaux
//     const { data: reseauSocialData, error: reseauSocialError } = await client
//       .from('reseau_social')
//       .select('nom_reseau_social, url_reseau_social')
//       .eq('id_formateur', formateurData.id_formateur);

//     if (reseauSocialError) {
//       throw new HttpException(
//         'Erreur lors de la récupération des réseaux sociaux',
//         HttpStatus.INTERNAL_SERVER_ERROR,
//       );
//     }

//     const facebook =
//       reseauSocialData?.find((r) => r.nom_reseau_social.toLowerCase() === 'facebook')
//         ?.url_reseau_social || '';
//     const instagram =
//       reseauSocialData?.find((r) => r.nom_reseau_social.toLowerCase() === 'instagram')
//         ?.url_reseau_social || '';

//     // 🔹 Meeting (rendez-vous)
//     const { data: meetingData, error: meetingError } = await client
//       .from('meeting')
//       .select('date_meeting, id_heure_meeting')
//       .eq('id_formateur', formateurData.id_formateur)
//       .order('date_meeting', { ascending: false })
//       .limit(1)
//       .maybeSingle();

//     if (meetingError) {
//       throw new HttpException(
//         'Erreur lors de la récupération des informations de meeting',
//         HttpStatus.INTERNAL_SERVER_ERROR,
//       );
//     }

//     let jourMeeting = '';
//     let heureMeeting = '';
//     if (meetingData) {
//       const date = new Date(meetingData.date_meeting);
//       jourMeeting = !isNaN(date.getTime()) ? date.toISOString().split('T')[0] : '';
//       heureMeeting = meetingData.id_heure_meeting?.toString() || '';
//     }

//     // 🔹 Retour final
//     return {
//       email: compteData?.email || '',
//       firstName: formateurData.prenom_formateur,
//       lastName: formateurData.nom_formateur,
//       ville: formateurData.ville_formateur,
//       specialitePrincipale: specialitePrincipaleId,
//       autreSpecialite:
//         formateurData.specialite_principale === 'Autre' ? 'Autre' : '',
//       autresSpecialites,
//       anneesExperience: formateurData.annees_experience,
//       biographie: formateurData.biographie_artisanale || '',
//       typeFormateur: formateurData.type_formateur,
//       facebook,
//       instagram,
//       jourMeeting,
//       heureMeeting,
//     };
//   }

//   // 🔸 Mise à jour du profil
//   @Put()
//   async updateProfile(
//     @Body() updateData: ProfileData,
//   ): Promise<{ success: boolean; message: string }> {
//     const client = this.supabaseService.getClient();
//     const testUserId = 1;

//     // Récupérer ID du formateur
//     const { data: formateurData, error: formateurError } = await client
//       .from('formateur')
//       .select('id_formateur')
//       .eq('id_compte', testUserId)
//       .maybeSingle();

//     if (formateurError || !formateurData) {
//       throw new HttpException('Formateur non trouvé', HttpStatus.NOT_FOUND);
//     }

//     const idFormateur = formateurData.id_formateur;

//     // 🔹 Update compte (email)
//     const { error: compteError } = await client
//       .from('compte')
//       .update({ email: updateData.email })
//       .eq('id_compte', testUserId);

//     if (compteError) {
//       throw new HttpException(
//         'Erreur lors de la mise à jour de l’email',
//         HttpStatus.INTERNAL_SERVER_ERROR,
//       );
//     }

//     // 🔹 Update formateur
//     const specialitePrincipaleValue =
//       updateData.autreSpecialite ||
//       (updateData.specialitePrincipale === 'Autre'
//         ? 'Autre'
//         : updateData.specialitePrincipale);

//     const { error: formateurUpdateError } = await client
//       .from('formateur')
//       .update({
//         prenom_formateur: updateData.firstName,
//         nom_formateur: updateData.lastName,
//         ville_formateur: updateData.ville,
//         specialite_principale: specialitePrincipaleValue,
//         annees_experience: updateData.anneesExperience,
//         type_formateur: updateData.typeFormateur,
//         biographie_artisanale: updateData.biographie,
//       })
//       .eq('id_formateur', idFormateur);

//     if (formateurUpdateError) {
//       throw new HttpException(
//         'Erreur lors de la mise à jour du formateur',
//         HttpStatus.INTERNAL_SERVER_ERROR,
//       );
//     }

//     // 🔹 Update réseaux sociaux
//     const { error: reseauSocialError } = await client
//       .from('reseau_social')
//       .upsert(
//         [
//           {
//             id_formateur: idFormateur,
//             nom_reseau_social: 'facebook',
//             url_reseau_social: updateData.facebook || '',
//           },
//           {
//             id_formateur: idFormateur,
//             nom_reseau_social: 'instagram',
//             url_reseau_social: updateData.instagram || '',
//           },
//         ],
//         { onConflict: 'id_formateur,nom_reseau_social' },
//       );

//     if (reseauSocialError) {
//       throw new HttpException(
//         'Erreur lors de la mise à jour des réseaux sociaux',
//         HttpStatus.INTERNAL_SERVER_ERROR,
//       );
//     }

//     // 🔹 Update formateur_specialite
//     await client.from('formateur_specialite').delete().eq('id_formateur', idFormateur);

//     if (updateData.autresSpecialites?.length > 0) {
//       const specialitesToAdd = updateData.autresSpecialites.map((id) => ({
//         id_formateur: idFormateur,
//         id_specialite: parseInt(id),
//       }));

//       const { error: specialiteLinkError } = await client
//         .from('formateur_specialite')
//         .insert(specialitesToAdd);

//       if (specialiteLinkError) {
//         throw new HttpException(
//           'Erreur lors de la mise à jour des spécialités',
//           HttpStatus.INTERNAL_SERVER_ERROR,
//         );
//       }
//     }

//     // 🔹 Update meeting
//     // Delete existing meeting for the formateur
//     await client.from('meeting').delete().eq('id_formateur', idFormateur);

//     const meetingData = {
//       id_formateur: idFormateur,
//       date_meeting: updateData.jourMeeting ? updateData.jourMeeting : null,
//       id_heure_meeting: updateData.heureMeeting ? parseInt(updateData.heureMeeting) : null,
//       type_meeting: 'initial', // Default value for type_meeting
//     };
//     this.logger.debug(`Attempting to insert meeting with data: ${JSON.stringify(meetingData)}`);
//     const { error: meetingError } = await client
//       .from('meeting')
//       .insert(meetingData);

//     if (meetingError) {
//       this.logger.error(`Meeting insert failed: ${JSON.stringify(meetingError)}`);
//       throw new HttpException(
//         `Erreur lors de la mise à jour du meeting: ${meetingError.message}`,
//         HttpStatus.INTERNAL_SERVER_ERROR,
//       );
//     }

//     return { success: true, message: 'Profil mis à jour avec succès !' };
//   }
// }

//==============================================================================


import { Controller, Get, Put, Body, Headers, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';

interface ProfileData {
  email: string;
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
}

@Controller('api/profile')
export class ProfileController {
  private readonly logger = new Logger(ProfileController.name);

  constructor(private readonly supabaseService: SupabaseService) {}

  // 🔹 Récupération du profil formateur
  @Get()
  async getProfile(@Headers('user-id') userId?: string): Promise<ProfileData> {
    const client = this.supabaseService.getClient();
    // Utiliser l'ID passé en header, ou fallback sur 1 pour les tests
    const testUserId = userId ? parseInt(userId) : 1;

    // ✅ 1. Vérifier d'abord que le compte existe
    const { data: compteData, error: compteError } = await client
      .from('compte')
      .select('id_compte, email, username')
      .eq('id_compte', testUserId)
      .maybeSingle();

    if (compteError) {
      this.logger.error('Erreur lors de la vérification du compte:', compteError);
      throw new HttpException(
        'Erreur lors de la vérification du compte', 
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }

    // ✅ 2. Si le compte n'existe pas, le créer automatiquement
    if (!compteData) {
      this.logger.warn(`⚠️ Compte id=${testUserId} non trouvé. Création automatique...`);

      const { data: newCompte, error: insertCompteError } = await client
        .from('compte')
        .insert({
          id_compte: testUserId,
          username: 'test_user',
          email: 'test@example.com',
          type_compte: 'formateur',
          statut: 'actif'
        })
        .select()
        .single();

      if (insertCompteError || !newCompte) {
        this.logger.error('❌ Erreur lors de la création du compte:', insertCompteError);
        throw new HttpException(
          `Impossible de créer le compte: ${insertCompteError?.message}`, 
          HttpStatus.INTERNAL_SERVER_ERROR
        );
      }

      this.logger.log(`✅ Compte créé: id=${newCompte.id_compte}, email=${newCompte.email}`);
    }

    // ✅ 3. Récupération du formateur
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
      this.logger.error('Erreur lors de la récupération du profil formateur:', formateurError);
      throw new HttpException(
        'Erreur lors de la récupération du profil formateur', 
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }

    // ✅ 4. Si le formateur n'existe pas, on le crée
    if (!formateurData) {
      this.logger.warn(`⚠️ Aucun formateur trouvé pour id_compte=${testUserId}. Création d'un profil vide...`);

      const { data: newFormateur, error: insertError } = await client
        .from('formateur')
        .insert({
          id_compte: testUserId,
          nom_formateur: '',
          prenom_formateur: '',
          ville_formateur: '',
          specialite_principale: '',
          annees_experience: 0,
          type_formateur: '',
          biographie_artisanale: ''
        })
        .select()
        .single();

      if (insertError || !newFormateur) {
        this.logger.error('❌ Erreur lors de la création du profil formateur:', insertError);
        throw new HttpException(
          `Impossible de créer le profil formateur: ${insertError?.message}`, 
          HttpStatus.INTERNAL_SERVER_ERROR
        );
      }

      this.logger.log(`✅ Nouveau profil formateur créé avec id_formateur=${newFormateur.id_formateur}`);

      // Retourner un profil vide avec l'email du compte
      return {
        email: compteData?.email || 'test@example.com',
        firstName: '',
        lastName: '',
        ville: '',
        specialitePrincipale: '',
        autreSpecialite: '',
        autresSpecialites: [],
        anneesExperience: 0,
        biographie: '',
        typeFormateur: '',
        facebook: '',
        instagram: '',
        jourMeeting: '',
        heureMeeting: '',
      };
    }

    // ✅ 5. Spécialité principale : récupérer l'ID depuis le nom stocké
    let specialitePrincipaleId = '';
    if (formateurData.specialite_principale && formateurData.specialite_principale !== 'Autre') {
      const { data: specialiteData, error: specialiteError } = await client
        .from('specialite')
        .select('id_specialite')
        .eq('intitule_specialite', formateurData.specialite_principale.trim())
        .maybeSingle();

      if (specialiteError) {
        this.logger.error('Erreur lors de la récupération de la spécialité principale:', specialiteError);
      }

      specialitePrincipaleId = specialiteData?.id_specialite?.toString() || '';
    } else if (formateurData.specialite_principale === 'Autre') {
      specialitePrincipaleId = 'Autre';
    }

    // ✅ 6. Autres spécialités
    const { data: specialitesData, error: specialitesError } = await client
      .from('formateur_specialite')
      .select('id_specialite')
      .eq('id_formateur', formateurData.id_formateur);

    if (specialitesError) {
      this.logger.error('Erreur lors de la récupération des autres spécialités:', specialitesError);
    }

    const autresSpecialites = specialitesData?.map((s) => s.id_specialite.toString()) || [];

    // ✅ 7. Réseaux sociaux
    const { data: reseauSocialData, error: reseauSocialError } = await client
      .from('reseau_social')
      .select('nom_reseau_social, url_reseau_social')
      .eq('id_formateur', formateurData.id_formateur);

    if (reseauSocialError) {
      this.logger.error('Erreur lors de la récupération des réseaux sociaux:', reseauSocialError);
    }

    const facebook = reseauSocialData?.find((r) => r.nom_reseau_social.toLowerCase() === 'facebook')?.url_reseau_social || '';
    const instagram = reseauSocialData?.find((r) => r.nom_reseau_social.toLowerCase() === 'instagram')?.url_reseau_social || '';

    // ✅ 8. Meeting
    const { data: meetingData, error: meetingError } = await client
      .from('meeting')
      .select('date_meeting, id_heure_meeting')
      .eq('id_formateur', formateurData.id_formateur)
      .order('date_meeting', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (meetingError) {
      this.logger.error('Erreur lors de la récupération du meeting:', meetingError);
    }

    let jourMeeting = '';
    let heureMeeting = '';
    if (meetingData) {
      const date = new Date(meetingData.date_meeting);
      jourMeeting = !isNaN(date.getTime()) ? date.toISOString().split('T')[0] : '';
      heureMeeting = meetingData.id_heure_meeting?.toString() || '';
    }

    // ✅ 9. Résultat final
    return {
      email: compteData?.email || '',
      firstName: formateurData.prenom_formateur || '',
      lastName: formateurData.nom_formateur || '',
      ville: formateurData.ville_formateur || '',
      specialitePrincipale: specialitePrincipaleId,
      autreSpecialite: formateurData.specialite_principale === 'Autre' ? 'Autre' : '',
      autresSpecialites,
      anneesExperience: formateurData.annees_experience || 0,
      biographie: formateurData.biographie_artisanale || '',
      typeFormateur: formateurData.type_formateur || '',
      facebook,
      instagram,
      jourMeeting,
      heureMeeting,
    };
  }

  // 🔸 Mise à jour du profil
  @Put()
  async updateProfile(
    @Body() updateData: ProfileData,
    @Headers('user-id') userId?: string
  ): Promise<{ success: boolean; message: string }> {
    const client = this.supabaseService.getClient();
    const testUserId = userId ? parseInt(userId) : 1;

    // Récupération du formateur
    const { data: formateurData, error: formateurError } = await client
      .from('formateur')
      .select('id_formateur')
      .eq('id_compte', testUserId)
      .maybeSingle();

    if (formateurError) {
      this.logger.error('Erreur lors de la récupération du formateur:', formateurError);
      throw new HttpException(
        'Erreur lors de la récupération du formateur', 
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }

    if (!formateurData) {
      throw new HttpException('Formateur non trouvé', HttpStatus.NOT_FOUND);
    }

    const idFormateur = formateurData.id_formateur;

    // Mise à jour de l'email
    const { error: compteError } = await client
      .from('compte')
      .update({ email: updateData.email })
      .eq('id_compte', testUserId);

    if (compteError) {
      this.logger.error('Erreur lors de la mise à jour de l\'email:', compteError);
      throw new HttpException(
        'Erreur lors de la mise à jour de l\'email', 
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }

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
        this.logger.error('Erreur lors de la récupération du libellé de la spécialité principale:', specialiteError);
        throw new HttpException(
          'Erreur lors de la récupération du libellé de la spécialité principale', 
          HttpStatus.INTERNAL_SERVER_ERROR
        );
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
      this.logger.error('Erreur lors de la mise à jour du formateur:', formateurUpdateError);
      throw new HttpException(
        'Erreur lors de la mise à jour du formateur', 
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }

    // Mise à jour des réseaux sociaux
    await client.from('reseau_social').delete().eq('id_formateur', idFormateur);

    const reseauxToInsert: Array<{ id_formateur: number; nom_reseau_social: string; url_reseau_social: string }> = [];
    
    if (updateData.facebook && updateData.facebook.trim() !== '') {
      reseauxToInsert.push({
        id_formateur: idFormateur,
        nom_reseau_social: 'facebook',
        url_reseau_social: updateData.facebook.trim(),
      });
    }
    
    if (updateData.instagram && updateData.instagram.trim() !== '') {
      reseauxToInsert.push({
        id_formateur: idFormateur,
        nom_reseau_social: 'instagram',
        url_reseau_social: updateData.instagram.trim(),
      });
    }

    if (reseauxToInsert.length > 0) {
      const { error: reseauSocialError } = await client
        .from('reseau_social')
        .insert(reseauxToInsert);

      if (reseauSocialError) {
        this.logger.error('Erreur lors de l\'insertion des réseaux sociaux:', reseauSocialError);
        throw new HttpException(
          'Erreur lors de la mise à jour des réseaux sociaux', 
          HttpStatus.INTERNAL_SERVER_ERROR
        );
      }
    }

    // Mise à jour des autres spécialités
    await client.from('formateur_specialite').delete().eq('id_formateur', idFormateur);
    
    if (updateData.autresSpecialites?.length > 0) {
      const specialitesToAdd = updateData.autresSpecialites.map((id) => ({
        id_formateur: idFormateur,
        id_specialite: parseInt(id),
      }));

      const { error: specialiteLinkError } = await client
        .from('formateur_specialite')
        .insert(specialitesToAdd);

      if (specialiteLinkError) {
        this.logger.error('Erreur lors de la mise à jour des spécialités:', specialiteLinkError);
        throw new HttpException(
          'Erreur lors de la mise à jour des spécialités', 
          HttpStatus.INTERNAL_SERVER_ERROR
        );
      }
    }

    // Mise à jour du meeting
    if (updateData.jourMeeting && updateData.heureMeeting) {
      await client.from('meeting').delete().eq('id_formateur', idFormateur);

      const meetingData = {
        id_formateur: idFormateur,
        date_meeting: updateData.jourMeeting,
        id_heure_meeting: parseInt(updateData.heureMeeting),
        type_meeting: 'initial',
      };

      const { error: meetingError } = await client.from('meeting').insert(meetingData);
      
      if (meetingError) {
        this.logger.error('Erreur lors de la mise à jour du meeting:', meetingError);
        throw new HttpException(
          `Erreur lors de la mise à jour du meeting: ${meetingError.message}`, 
          HttpStatus.INTERNAL_SERVER_ERROR
        );
      }
    }

    this.logger.log(`✅ Profil formateur id=${idFormateur} mis à jour avec succès`);
    return { success: true, message: 'Profil mis à jour avec succès !' };
  }
}