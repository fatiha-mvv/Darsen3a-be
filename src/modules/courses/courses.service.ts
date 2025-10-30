// src/courses/courses.service.ts
import { Injectable } from '@nestjs/common';
import {  BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';

import { SupabaseService } from '../../supabase/supabase.service';
import { CreateCourseDto, UpdateCourseDto } from './dto/courses.dto';

@Injectable()
export class CoursesService {
  constructor(private readonly supabaseService: SupabaseService) {}

  async create(dto: CreateCourseDto, image?: Express.Multer.File) {
    const supabase = this.supabaseService.getClient();

    try {
      let imageUrl: string | null = null;

      // Upload de l'image si fournie
      if (image) {
        const timestamp = Date.now();
        const fileName = `course_${timestamp}_${image.originalname}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('courses') // Bucket différent pour les cours
          .upload(fileName, image.buffer, {
            contentType: image.mimetype,
            upsert: false,
          });

        if (uploadError) {
          console.error('Erreur upload image:', uploadError);
          throw new Error(`Erreur lors de l'upload de l'image: ${uploadError.message}`);
        }

        const { data: urlData } = supabase.storage
          .from('courses')
          .getPublicUrl(fileName);

        imageUrl = urlData.publicUrl;
      }

      const dateCreation = dto.date_creation_cours || new Date().toISOString().split('T')[0];

      // ✅ NE PAS inclure id_cours ici (il sera auto-généré)
      const { data, error } = await supabase
        .from('cours')
        .insert([
          {
            id_formateur: dto.id_formateur,
            id_specialite: dto.id_specialite,
            titre_cours: dto.titre_cours,
            description_cours: dto.description_cours,
            niveau_cours: dto.niveau_cours,
            prix_cours: dto.prix_cours,
            type_cours: dto.type_cours,
            visibilite_cours: dto.visibilite_cours,
            date_creation_cours: dateCreation,
            miniature_cours: imageUrl,
          },
        ])
        .select();

      if (error) {
        console.error('❌ Erreur Supabase:', error);
        throw new Error(error.message);
      }

      console.log('✅ Cours créé:', data[0]);
      return { message: 'Cours créé avec succès', data: data[0] };
    } catch (error: any) {
      console.error('❌ Service error:', error);
      throw new Error(error.message || 'Erreur lors de la création du cours');
    }
  }

  async findAllByTrainer(idFormateur: number) {
    const supabase = this.supabaseService.getClient();

    // Récupérer les cours avec leurs spécialités
    const { data: courses, error: coursesError } = await supabase
      .from('cours')
      .select(`
        *,
        specialite:id_specialite (
          id_specialite,
          intitule_specialite,
          description_specialite
        )
      `)
      .eq('id_formateur', idFormateur)
      .order('date_creation_cours', { ascending: false });

    if (coursesError) {
      throw new Error(coursesError.message);
    }

    // Pour les cours, on peut récupérer le nombre d'étudiants inscrits si vous avez une table d'inscription
    const coursesWithEnrollment = await Promise.all(
      courses.map(async (cours) => {
        // Si vous avez une table d'inscription aux cours, ajoutez cette partie
        // const { count, error: countError } = await supabase
        //   .from('inscription_cours') // À adapter selon votre schéma
        //   .select('*', { count: 'exact', head: true })
        //   .eq('id_cours', cours.id_cours);

        return {
          ...cours,
          specialite: cours.specialite?.intitule_specialite || 'Non spécifié',
          // enrolledStudents: count || 0, // À décommenter quand vous aurez la table
        };
      })
    );

    return coursesWithEnrollment;
  }

  async findOne(id: number) {
    const supabase = this.supabaseService.getClient();

    // Récupérer le cours avec sa spécialité
    const { data: cours, error: coursError } = await supabase
      .from('cours')
      .select(`
        *,
        specialite:id_specialite (
          id_specialite,
          intitule_specialite,
          description_specialite
        )
      `)
      .eq('id_cours', id)
      .single();

    if (coursError || !cours) {
      throw new Error(`Cours avec l'ID ${id} non trouvé`);
    }

    // Si vous avez une table d'inscription aux cours
    // const { count, error: countError } = await supabase
    //   .from('inscription_cours')
    //   .select('*', { count: 'exact', head: true })
    //   .eq('id_cours', id);

    return {
      ...cours,
      specialite: cours.specialite?.intitule_specialite || 'Non spécifié',
      // enrolledStudents: count || 0, // À décommenter quand vous aurez la table
    };
  }

  async update(id: number, dto: UpdateCourseDto, userId: number, image?: Express.Multer.File) {
    const supabase = this.supabaseService.getClient();

    try {
      // Vérifier que le cours existe et appartient au formateur
      const { data: course, error: fetchError } = await supabase
        .from('cours')
        .select('*')
        .eq('id_cours', id)
        .single();

      if (fetchError || !course) {
        throw new Error(`Cours avec l'ID ${id} non trouvé`);
      }

      console.log('🔍 UPDATE COURS - Comparaison IDs:');
      console.log('  - Course id_formateur:', course.id_formateur, typeof course.id_formateur);
      console.log('  - User ID:', userId, typeof userId);
      
      // ✅ Convertir les deux en nombre pour comparaison
      const courseOwnerId = Number(course.id_formateur);
      const currentUserId = Number(userId);
      
      console.log('  - Après conversion:', courseOwnerId, '===', currentUserId, '?', courseOwnerId === currentUserId);

      if (courseOwnerId !== currentUserId) {
        throw new Error("Vous n'êtes pas autorisé à modifier ce cours");
      }

      let imageUrl: string | undefined = undefined;

      // Upload de la nouvelle image si fournie
      if (image) {
        // Supprimer l'ancienne image si elle existe
        if (course.miniature_cours) {
          const oldFileName = course.miniature_cours.split('/').pop();
          if (oldFileName) {
            await supabase.storage
              .from('courses')
              .remove([oldFileName]);
          }
        }

        // Upload de la nouvelle image
        const timestamp = Date.now();
        const fileName = `course_${timestamp}_${image.originalname}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('courses')
          .upload(fileName, image.buffer, {
            contentType: image.mimetype,
            upsert: false,
          });

        if (uploadError) {
          throw new Error(`Erreur lors de l'upload de l'image: ${uploadError.message}`);
        }

        // Obtenir l'URL publique
        const { data: urlData } = supabase.storage
          .from('courses')
          .getPublicUrl(fileName);

        imageUrl = urlData.publicUrl;
      }

      // Préparer les données à mettre à jour
      const updateData = { ...dto };
      if (imageUrl) {
        updateData.miniature_cours = imageUrl;
      }

      // Mettre à jour le cours
      const { data, error } = await supabase
        .from('cours')
        .update(updateData)
        .eq('id_cours', id)
        .select();

      if (error) {
        throw new Error(error.message);
      }

      console.log('✅ Cours modifié avec succès:', data[0]);
      return { message: 'Cours modifié avec succès', data: data[0] };
    } catch (error: any) {
      console.error('❌ Service error:', error);
      throw new Error(error.message || 'Erreur lors de la modification du cours');
    }
  }


// async remove(id: number, userId: number) {
//   const supabase = this.supabaseService.getClient();

//   try {
//     // Vérifier que le cours existe et appartient au formateur
//     const { data: course, error: fetchError } = await supabase
//       .from('cours')
//       .select('*')
//       .eq('id_cours', id)
//       .single();

//     if (fetchError || !course) {
//       throw new Error(`Cours avec l'ID ${id} non trouvé`);
//     }

//     // ✅ Vérifier que le formateur est propriétaire
//     const courseOwnerId = Number(course.id_formateur);
//     const currentUserId = Number(userId);
    
//     if (courseOwnerId !== currentUserId) {
//       throw new Error("Vous n'êtes pas autorisé à supprimer ce cours");
//     }

//     // ✅ VÉRIFIER S'IL Y A DES ÉTUDIANTS INSCRITS
//     const { count, error: countError } = await supabase
//       .from('student_cours')
//       .select('*', { count: 'exact', head: true })
//       .eq('id_cours', id);

//     if (countError) {
//       throw new Error(`Erreur lors de la vérification des inscriptions: ${countError.message}`);
//     }

//     if (count && count > 0) {
//       throw new Error(`Impossible de supprimer le cours: ${count} étudiant(s) y sont inscrits`);
//     }

//     // Supprimer l'image du storage si elle existe
//     if (course.miniature_cours) {
//       const fileName = course.miniature_cours.split('/').pop();
//       if (fileName) {
//         await supabase.storage
//           .from('courses')
//           .remove([fileName]);
//       }
//     }

//     // Supprimer le cours
//     const { error } = await supabase
//       .from('cours')
//       .delete()
//       .eq('id_cours', id);

//     if (error) {
//       throw new Error(error.message);
//     }

//     console.log('✅ Cours supprimé avec succès');
//     return { message: 'Cours supprimé avec succès' };
//   } catch (error: any) {
//     console.error('❌ Service error:', error);
//     throw new Error(error.message || 'Erreur lors de la suppression du cours');
//   }
// }
 async remove(id: number, userId: number) {
    const supabase = this.supabaseService.getClient();

    try {
      // Vérifier que le cours existe et appartient au formateur
      const { data: course, error: fetchError } = await supabase
        .from('cours')
        .select('*')
        .eq('id_cours', id)
        .single();

      if (fetchError || !course) {
        throw new NotFoundException(`Cours avec l'ID ${id} non trouvé`);
      }

      // ✅ Vérifier que le formateur est propriétaire
      const courseOwnerId = Number(course.id_formateur);
      const currentUserId = Number(userId);
      
      if (courseOwnerId !== currentUserId) {
        throw new ForbiddenException("Vous n'êtes pas autorisé à supprimer ce cours");
      }

      // ✅ VÉRIFIER S'IL Y A DES ÉTUDIANTS INSCRITS
      const { count, error: countError } = await supabase
        .from('student_cours')
        .select('*', { count: 'exact', head: true })
        .eq('id_cours', id);

      if (countError) {
        throw new BadRequestException(`Erreur lors de la vérification des inscriptions: ${countError.message}`);
      }

      if (count && count > 0) {
        throw new BadRequestException(`Impossible de supprimer le cours: ${count} étudiant(s) y sont inscrits`);
      }

      // Supprimer l'image du storage si elle existe
      if (course.miniature_cours) {
        const fileName = course.miniature_cours.split('/').pop();
        if (fileName) {
          await supabase.storage
            .from('courses')
            .remove([fileName]);
        }
      }

      // Supprimer le cours
      const { error } = await supabase
        .from('cours')
        .delete()
        .eq('id_cours', id);

      if (error) {
        throw new BadRequestException(error.message);
      }

      console.log('✅ Cours supprimé avec succès');
      return { message: 'Cours supprimé avec succès' };
    } catch (error: any) {
      console.error('❌ Service error:', error);
      
      // Si l'erreur est déjà une exception HTTP, la propager
      if (error instanceof BadRequestException || 
          error instanceof ForbiddenException || 
          error instanceof NotFoundException) {
        throw error;
      }
      
      // Sinon, créer une BadRequestException
      throw new BadRequestException(error.message || 'Erreur lors de la suppression du cours');
    }
  }


}