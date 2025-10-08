// import { Injectable, BadRequestException } from '@nestjs/common';
// import { SupabaseService } from '../../../supabase/supabase.service';
// import * as bcrypt from 'bcrypt';
// import { addDays, startOfWeek } from 'date-fns';

// // Define interface for RESEAU_SOCIAL table
// interface ReseauSocial {
//   nom_reseau_social: string;
//   id_formateur: number;
//   url_reseau_social: string | null;
// }

// interface FormData {
//   email: string;
//   firstName: string;
//   lastName: string;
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
// }

// @Injectable()
// export class UsersService {
//   constructor(private readonly supabaseService: SupabaseService) {}

//   async registerFormateur(formData: FormData): Promise<{ message: string; id_compte: number }> {
//     const client = this.supabaseService.getClient();
//     const saltRounds = 10;

//     try {
//       // Hash password
//       const hashedPassword = await bcrypt.hash(formData.password, saltRounds);

//       // Insert into COMPTE
//       const { data: compteData, error: compteError } = await client
//         .from('compte')
//         .insert({
//           username: formData.email,
//           password: hashedPassword,
//           type_compte: 'formateur',
//           statut: 'pending',
//           email: formData.email,
//           avatar_url: null,
//         })
//         .select('id_compte')
//         .single();

//       if (compteError) throw new BadRequestException(`Erreur COMPTE: ${compteError.message}`);
//       const id_compte = compteData.id_compte;

//       // Handle specialite_principale
//       let specialite_principale = '';
//       let specialitePrincipaleId = 0;
//       if (formData.specialitePrincipale === 'Autre') {
//         const { data: newSpec, error: specError } = await client
//           .from('specialite')
//           .insert({
//             intitule_specialite: formData.autreSpecialite,
//             description_specialite: 'Spécialité personnalisée',
//           })
//           .select('id_specialite')
//           .single();

//         if (specError) throw new BadRequestException(`Erreur SPECIALITE: ${specError.message}`);
//         specialite_principale = formData.autreSpecialite;
//         specialitePrincipaleId = newSpec.id_specialite;
//       } else {
//         specialitePrincipaleId = parseInt(formData.specialitePrincipale);
//         const { data: spec, error: specError } = await client
//           .from('specialite')
//           .select('intitule_specialite')
//           .eq('id_specialite', specialitePrincipaleId)
//           .single();

//         if (specError) throw new BadRequestException(`Erreur SPECIALITE: ${specError.message}`);
//         specialite_principale = spec.intitule_specialite;
//       }

//       // Insert into FORMATEUR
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

//       if (formateurError) throw new BadRequestException(`Erreur FORMATEUR: ${formateurError.message}`);

//       // Insert into FORMATEUR_SPECIALITE
//       const specialiteIds = [specialitePrincipaleId, ...formData.autresSpecialites.map(id => parseInt(id))].filter(
//         id => id > 0
//       );
//       if (specialiteIds.length > 0) {
//         const inserts = specialiteIds.map(id_specialite => ({
//           id_formateur: id_compte,
//           id_specialite,
//         }));
//         const { error: fsError } = await client.from('formateur_specialite').insert(inserts);
//         if (fsError) throw new BadRequestException(`Erreur FORMATEUR_SPECIALITE: ${fsError.message}`);
//       }

//       // Calculate DATE_MEETING
//       const dayMap: { [key: string]: number } = {
//         Lundi: 1,
//         Mardi: 2,
//         Mercredi: 3,
//         Jeudi: 4,
//         Vendredi: 5,
//         Samedi: 6,
//         Dimanche: 0,
//       };
//       const today = new Date();
//       const targetDay = dayMap[formData.jourMeeting] || 0;
//       let dateMeeting = startOfWeek(today, { weekStartsOn: 0 });
//       dateMeeting = addDays(dateMeeting, (targetDay - dateMeeting.getDay() + 7) % 7);
//       if (dateMeeting <= today) dateMeeting = addDays(dateMeeting, 7);

//       // Insert into MEETING
//       const { error: meetingError } = await client.from('meeting').insert({
//         id_formateur: id_compte,
//         id_heure_meeting: parseInt(formData.heureMeeting),
//         type_meeting: 'validation',
//         date_meeting: dateMeeting.toISOString().split('T')[0],
//       });

//       if (meetingError) throw new BadRequestException(`Erreur MEETING: ${meetingError.message}`);

//       // Insert into RESEAU_SOCIAL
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
//         if (rsError) throw new BadRequestException(`Erreur RESEAU_SOCIAL: ${rsError.message}`);
//       }

//       return { message: 'Inscription réussie', id_compte };
//     } catch (error: any) {
//       throw new BadRequestException(`Erreur d'inscription: ${error.message}`);
//     }
//   }
// }






import { Injectable, BadRequestException } from '@nestjs/common';
import { SupabaseService } from '../../../supabase/supabase.service';
import * as bcrypt from 'bcrypt';
import { addDays, startOfWeek } from 'date-fns';

interface ReseauSocial {
  nom_reseau_social: string;
  id_formateur: number;
  url_reseau_social: string | null;
}

interface FormData {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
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

@Injectable()
export class TrainerService {
  constructor(private readonly supabaseService: SupabaseService) {}

  async registerFormateur(formData: FormData): Promise<{ message: string; id_compte: number }> {
    const client = this.supabaseService.getClient();
    const saltRounds = 10;

    try {
      // Hash password
      const hashedPassword = await bcrypt.hash(formData.password, saltRounds);

      // Insert into compte
      const { data: compteData, error: compteError } = await client
        .from('compte')
        .insert({
          username: formData.email,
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
      let specialitePrincipaleId = 0;
      if (formData.specialitePrincipale === 'Autre') {
        const { data: newSpec, error: specError } = await client
          .from('specialite')
          .insert({
            intitule_specialite: formData.autreSpecialite,
            description_specialite: 'Spécialité personnalisée',
          })
          .select('id_specialite')
          .single();

        if (specError) throw new BadRequestException(`Erreur specialite: ${specError.message}`);
        specialite_principale = formData.autreSpecialite;
        specialitePrincipaleId = newSpec.id_specialite;
      } else {
        specialitePrincipaleId = parseInt(formData.specialitePrincipale);
        const { data: spec, error: specError } = await client
          .from('specialite')
          .select('intitule_specialite')
          .eq('id_specialite', specialitePrincipaleId)
          .single();

        if (specError) throw new BadRequestException(`Erreur specialite: ${specError.message}`);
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

      // Insert into formateur_specialite
      const specialiteIds = [specialitePrincipaleId, ...formData.autresSpecialites.map(id => parseInt(id))].filter(
        id => id > 0
      );
      if (specialiteIds.length > 0) {
        const inserts = specialiteIds.map(id_specialite => ({
          id_formateur: id_compte,
          id_specialite,
        }));
        const { error: fsError } = await client.from('formateur_specialite').insert(inserts);
        if (fsError) throw new BadRequestException(`Erreur formateur_specialite: ${fsError.message}`);
      }

      // Calculate date_meeting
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
      const targetDay = dayMap[formData.jourMeeting] || 0;
      let dateMeeting = startOfWeek(today, { weekStartsOn: 0 });
      dateMeeting = addDays(dateMeeting, (targetDay - dateMeeting.getDay() + 7) % 7);
      if (dateMeeting <= today) dateMeeting = addDays(dateMeeting, 7);

      // Insert into meeting
      const { error: meetingError } = await client.from('meeting').insert({
        id_meeting: Date.now(),
        id_formateur: id_compte,
        id_heure_meeting: parseInt(formData.heureMeeting),
        type_meeting: 'validation',
        date_meeting: dateMeeting.toISOString().split('T')[0],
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

      return { message: 'Inscription réussie', id_compte };
    } catch (error: any) {
      throw new BadRequestException(`Erreur d'inscription: ${error.message}`);
    }
  }
}
