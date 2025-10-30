// import { Injectable, BadRequestException } from '@nestjs/common';
// import { SupabaseService } from '../../../supabase/supabase.service';
// import * as bcrypt from 'bcrypt';
// import { addDays, startOfWeek, setDay } from 'date-fns';

// interface ReseauSocial {
//   nom_reseau_social: string;
//   id_formateur: number;
//   url_reseau_social: string | null;
// }

// interface FormData {
//   email: string;
//   firstName: string;
//   lastName: string;
//   username: string;
//   password: string;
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
//   typeMeeting: string;
// }

// @Injectable()
// export class TrainerService {
//   constructor(private readonly supabaseService: SupabaseService) {}

//   async registerFormateur(formData: FormData): Promise<{ message: string; id_compte: number; date_meeting?: string }> {
//     const client = this.supabaseService.getClient();
//     const saltRounds = 10;

//     try {
//       // Validate required fields
//       if (!formData.specialitePrincipale) {
//         throw new BadRequestException("La spécialité principale est requise.");
//       }
//       if (formData.specialitePrincipale === 'Autre' && (!formData.autreSpecialite || formData.autreSpecialite.trim() === '')) {
//         throw new BadRequestException("La spécialité personnalisée (autreSpecialite) est requise et ne peut pas être vide.");
//       }

//       // Hash password
//       const hashedPassword = await bcrypt.hash(formData.password, saltRounds);

//       // Insert into compte
//       const { data: compteData, error: compteError } = await client
//         .from('compte')
//         .insert({
//           username: formData.username,
//           password: hashedPassword,
//           type_compte: 'formateur',
//           statut: 'pending',
//           email: formData.email,
//           avatar_url: null,
//         })
//         .select('id_compte')
//         .single();

//       if (compteError) throw new BadRequestException(`Erreur compte: ${compteError.message}`);
//       const id_compte = compteData.id_compte;

//       // Handle specialite_principale
//       let specialite_principale = '';
//       if (formData.specialitePrincipale === 'Autre') {
//         specialite_principale = formData.autreSpecialite.trim();
//       } else {
//         const specialitePrincipaleId = parseInt(formData.specialitePrincipale);
//         if (isNaN(specialitePrincipaleId) || specialitePrincipaleId <= 0) {
//           throw new BadRequestException("L'ID de la spécialité principale est invalide.");
//         }
//         const { data: spec, error: specError } = await client
//           .from('specialite')
//           .select('intitule_specialite')
//           .eq('id_specialite', specialitePrincipaleId)
//           .single();

//         if (specError || !spec) {
//           throw new BadRequestException(`Erreur specialite: ${specError?.message || 'Spécialité non trouvée'}`);
//         }
//         specialite_principale = spec.intitule_specialite;
//       }

//       // Insert into formateur
//       const { error: formateurError } = await client.from('formateur').insert({
//         id_formateur: id_compte,
//         id_compte,
//         nom_formateur: formData.lastName,
//         prenom_formateur: formData.firstName,
//         ville_formateur: formData.ville,
//         specialite_principale,
//         annees_experience: formData.anneesExperience,
//         type_formateur: formData.typeFormateur,
//         biographie_artisanale: formData.biographie,
//       });

//       if (formateurError) throw new BadRequestException(`Erreur formateur: ${formateurError.message}`);

//       // Insert into formateur_specialite for autresSpecialites
//       const specialiteIds = formData.autresSpecialites
//         .map(id => parseInt(id))
//         .filter(id => id > 0 && !isNaN(id));
//       if (specialiteIds.length > 0) {
//         const inserts = specialiteIds.map(id_specialite => ({
//           id_formateur: id_compte,
//           id_specialite,
//         }));
//         const { error: fsError } = await client.from('formateur_specialite').insert(inserts);
//         if (fsError) throw new BadRequestException(`Erreur formateur_specialite: ${fsError.message}`);
//       }

//       // Calculate and validate date_meeting
//       const dayMap: { [key: string]: number } = {
//         Lundi: 1,
//         Mardi: 2,
//         Mercredi: 3,
//         Jeudi: 4,
//         Vendredi: 5,
//         Samedi: 6,
//         Dimanche: 0,
//       };

//       const targetDay = dayMap[formData.jourMeeting];
//       if (targetDay === undefined) {
//         throw new BadRequestException("Jour de meeting invalide.");
//       }

//       const heureMeetingId = parseInt(formData.heureMeeting);
//       if (isNaN(heureMeetingId) || heureMeetingId <= 0) {
//         throw new BadRequestException("Heure de meeting invalide.");
//       }

//       // Validate heureMeeting exists
//       const { data: heure } = await client
//         .from('heure_meeting')
//         .select('id_heure_meeting')
//         .eq('id_heure_meeting', heureMeetingId)
//         .single();
//       if (!heure) {
//         throw new BadRequestException("Heure de meeting invalide.");
//       }

//       // Calculate initial date_meeting
//       const today = new Date();
//       let dateMeeting = setDay(today, targetDay, { weekStartsOn: 0 });
//       if (dateMeeting <= today) {
//         dateMeeting = addDays(dateMeeting, 7);
//       }

//       // Check availability and find a free slot
//       let maxAttempts = 4;
//       let attempt = 0;
//       let isSlotAvailable = false;
//       let finalDate: string | undefined;

//       while (attempt < maxAttempts && !isSlotAvailable) {
//         const formattedDate = dateMeeting.toISOString().split('T')[0];

//         // Verify that the calculated date matches the target day
//         if (dateMeeting.getDay() !== targetDay) {
//           throw new Error(`Erreur interne: la date calculée (${formattedDate}) ne correspond pas au jour cible (${formData.jourMeeting}).`);
//         }

//         // Check if a meeting exists for the date and time
//         const { data: existingMeetings, error: checkError } = await client
//           .from('meeting')
//           .select('id_meeting')
//           .eq('date_meeting', formattedDate)
//           .eq('id_heure_meeting', heureMeetingId);

//         if (checkError) {
//           throw new BadRequestException(`Erreur lors de la vérification de disponibilité: ${checkError.message}`);
//         }

//         if (!existingMeetings || existingMeetings.length === 0) {
//           isSlotAvailable = true;
//           finalDate = formattedDate;
//         } else {
//           // Move to the same day in the next week
//           dateMeeting = addDays(dateMeeting, 7);
//           attempt++;
//         }
//       }

//       if (!isSlotAvailable) {
//         throw new BadRequestException(
//           `Aucun créneau disponible pour ${formData.jourMeeting} à l’heure choisie pour les 4 prochaines semaines.`
//         );
//       }

//       // Insert into meeting
//       const { error: meetingError } = await client.from('meeting').insert({
//         id_meeting: Date.now(), // Note: Consider using UUID for better uniqueness
//         id_formateur: id_compte,
//         id_heure_meeting: heureMeetingId,
//         type_meeting: formData.typeMeeting,
//         date_meeting: finalDate,
//       });

//       if (meetingError) throw new BadRequestException(`Erreur meeting: ${meetingError.message}`);

//       // Insert into reseau_social
//       const reseaux: ReseauSocial[] = [];
//       if (formData.facebook) {
//         reseaux.push({
//           nom_reseau_social: 'Facebook',
//           id_formateur: id_compte,
//           url_reseau_social: formData.facebook,
//         });
//       }
//       if (formData.instagram) {
//         reseaux.push({
//           nom_reseau_social: 'Instagram',
//           id_formateur: id_compte,
//           url_reseau_social: formData.instagram,
//         });
//       }
//       if (reseaux.length > 0) {
//         const { error: rsError } = await client.from('reseau_social').insert(reseaux);
//         if (rsError) throw new BadRequestException(`Erreur reseau_social: ${rsError.message}`);
//       }

//       return { message: 'Inscription réussie', id_compte, date_meeting: finalDate };
//     } catch (error: any) {
//       throw new BadRequestException(`Erreur d'inscription: ${error.message}`);
//     }
//   }
// }



//---------> aapres ajout de dto
import { Injectable, BadRequestException } from '@nestjs/common';
import { SupabaseService } from '../../../supabase/supabase.service';
import { RegisterTrainerDto } from './dto/register-trainer.dto';
import * as bcrypt from 'bcrypt';
import { addDays, setDay } from 'date-fns';

interface ReseauSocial {
  nom_reseau_social: string;
  id_formateur: number;
  url_reseau_social: string | null;
}

@Injectable()
export class TrainerService {
  constructor(private readonly supabaseService: SupabaseService) {}

  async registerFormateur(formData: RegisterTrainerDto): Promise<{ message: string; id_compte: number; date_meeting?: string }> {
    const client = this.supabaseService.getClient();
    const saltRounds = 10;

    try {
      // Note: Les validations de base (email, firstName, etc.) sont maintenant gérées par le DTO
      // On garde seulement les validations métier spécifiques
      
      // Validation métier pour spécialité "Autre"
      if (formData.specialitePrincipale === 'Autre' && (!formData.autreSpecialite || formData.autreSpecialite.trim() === '')) {
        throw new BadRequestException("La spécialité personnalisée (autreSpecialite) est requise et ne peut pas être vide.");
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(formData.password, saltRounds);

      // Insert into compte
      const { data: compteData, error: compteError } = await client
        .from('compte')
        .insert({
          username: formData.username,
          password: hashedPassword,
          type_compte: 'formateur',
          statut: 'pending',
          email: formData.email,
          avatar_url: null,
        })
        .select('id_compte')
        .single();

      if (compteError) throw new BadRequestException(`Erreur compte: ${compteError.message}`);
      const id_compte = compteData.id_compte;

      // Handle specialite_principale
      let specialite_principale = '';
      if (formData.specialitePrincipale === 'Autre') {
        specialite_principale = formData.autreSpecialite!.trim();
      } else {
        const specialitePrincipaleId = parseInt(formData.specialitePrincipale);
        if (isNaN(specialitePrincipaleId) || specialitePrincipaleId <= 0) {
          throw new BadRequestException("L'ID de la spécialité principale est invalide.");
        }
        const { data: spec, error: specError } = await client
          .from('specialite')
          .select('intitule_specialite')
          .eq('id_specialite', specialitePrincipaleId)
          .single();

        if (specError || !spec) {
          throw new BadRequestException(`Erreur specialite: ${specError?.message || 'Spécialité non trouvée'}`);
        }
        specialite_principale = spec.intitule_specialite;
      }

      // Insert into formateur
      const { error: formateurError } = await client.from('formateur').insert({
        id_formateur: id_compte,
        id_compte,
        nom_formateur: formData.lastName,
        prenom_formateur: formData.firstName,
        ville_formateur: formData.ville,
        specialite_principale,
        annees_experience: formData.anneesExperience,
        type_formateur: formData.typeFormateur,
        biographie_artisanale: formData.biographie,
      });

      if (formateurError) throw new BadRequestException(`Erreur formateur: ${formateurError.message}`);

      // Insert into formateur_specialite for autresSpecialites
      if (formData.autresSpecialites && formData.autresSpecialites.length > 0) {
        const specialiteIds = formData.autresSpecialites
          .map(id => parseInt(id))
          .filter(id => id > 0 && !isNaN(id));
        
        if (specialiteIds.length > 0) {
          const inserts = specialiteIds.map(id_specialite => ({
            id_formateur: id_compte,
            id_specialite,
          }));
          const { error: fsError } = await client.from('formateur_specialite').insert(inserts);
          if (fsError) throw new BadRequestException(`Erreur formateur_specialite: ${fsError.message}`);
        }
      }

      // Calculate and validate date_meeting
      const dayMap: { [key: string]: number } = {
        Lundi: 1,
        Mardi: 2,
        Mercredi: 3,
        Jeudi: 4,
        Vendredi: 5,
        Samedi: 6,
        Dimanche: 0,
      };

      const targetDay = dayMap[formData.jourMeeting];
      if (targetDay === undefined) {
        throw new BadRequestException("Jour de meeting invalide.");
      }

      const heureMeetingId = parseInt(formData.heureMeeting);
      if (isNaN(heureMeetingId) || heureMeetingId <= 0) {
        throw new BadRequestException("Heure de meeting invalide.");
      }

      // Validate heureMeeting exists
      const { data: heure } = await client
        .from('heure_meeting')
        .select('id_heure_meeting')
        .eq('id_heure_meeting', heureMeetingId)
        .single();
      if (!heure) {
        throw new BadRequestException("Heure de meeting invalide.");
      }

      // Calculate initial date_meeting
      const today = new Date();
      let dateMeeting = setDay(today, targetDay, { weekStartsOn: 0 });
      if (dateMeeting <= today) {
        dateMeeting = addDays(dateMeeting, 7);
      }

      // Check availability and find a free slot
      let maxAttempts = 4;
      let attempt = 0;
      let isSlotAvailable = false;
      let finalDate: string | undefined;

      while (attempt < maxAttempts && !isSlotAvailable) {
        const formattedDate = dateMeeting.toISOString().split('T')[0];

        // Verify that the calculated date matches the target day
        if (dateMeeting.getDay() !== targetDay) {
          throw new Error(`Erreur interne: la date calculée (${formattedDate}) ne correspond pas au jour cible (${formData.jourMeeting}).`);
        }

        // Check if a meeting exists for the date and time
        const { data: existingMeetings, error: checkError } = await client
          .from('meeting')
          .select('id_meeting')
          .eq('date_meeting', formattedDate)
          .eq('id_heure_meeting', heureMeetingId);

        if (checkError) {
          throw new BadRequestException(`Erreur lors de la vérification de disponibilité: ${checkError.message}`);
        }

        if (!existingMeetings || existingMeetings.length === 0) {
          isSlotAvailable = true;
          finalDate = formattedDate;
        } else {
          // Move to the same day in the next week
          dateMeeting = addDays(dateMeeting, 7);
          attempt++;
        }
      }

      if (!isSlotAvailable) {
        throw new BadRequestException(
          `Aucun créneau disponible pour ${formData.jourMeeting} à l'heure choisie pour les 4 prochaines semaines.`
        );
      }

      // Insert into meeting
      const { error: meetingError } = await client.from('meeting').insert({
        id_meeting: Date.now(), // Note: Consider using UUID for better uniqueness
        id_formateur: id_compte,
        id_heure_meeting: heureMeetingId,
        type_meeting: formData.typeMeeting,
        date_meeting: finalDate,
      });

      if (meetingError) throw new BadRequestException(`Erreur meeting: ${meetingError.message}`);

      // Insert into reseau_social
      const reseaux: ReseauSocial[] = [];
      if (formData.facebook) {
        reseaux.push({
          nom_reseau_social: 'Facebook',
          id_formateur: id_compte,
          url_reseau_social: formData.facebook,
        });
      }
      if (formData.instagram) {
        reseaux.push({
          nom_reseau_social: 'Instagram',
          id_formateur: id_compte,
          url_reseau_social: formData.instagram,
        });
      }
      if (reseaux.length > 0) {
        const { error: rsError } = await client.from('reseau_social').insert(reseaux);
        if (rsError) throw new BadRequestException(`Erreur reseau_social: ${rsError.message}`);
      }

      return { message: 'Inscription réussie', id_compte, date_meeting: finalDate };
    } catch (error: any) {
      throw new BadRequestException(`Erreur d'inscription: ${error.message}`);
    }
  }
}