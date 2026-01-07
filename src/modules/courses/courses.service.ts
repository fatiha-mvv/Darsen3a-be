// src/courses/courses.service.ts
import { Injectable } from '@nestjs/common';
import {  BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';

import { SupabaseService } from '../../supabase/supabase.service';
import { CreateCourseDto, UpdateCourseDto } from './dto/courses.dto';
import { NotificationService } from '../notifications/notification.service';

@Injectable()
export class CoursesService {
  constructor(private readonly supabaseService: SupabaseService,
       private readonly notificationService: NotificationService,
  ) {}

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

      //  NE PAS inclure id_cours ici (il sera auto-généré)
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
        console.error(' Erreur Supabase:', error);
        throw new Error(error.message);
      }

      console.log(' Cours créé:', data[0]);
      return { message: 'Cours créé avec succès', data: data[0] };
    } catch (error: any) {
      console.error(' Service error:', error);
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

      console.log(' UPDATE COURS - Comparaison IDs:');
      console.log('  - Course id_formateur:', course.id_formateur, typeof course.id_formateur);
      console.log('  - User ID:', userId, typeof userId);
      
      //  Convertir les deux en nombre pour comparaison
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

      console.log('Cours modifié avec succès:', data[0]);
      return { message: 'Cours modifié avec succès', data: data[0] };
    } catch (error: any) {
      console.error(' Service error:', error);
      throw new Error(error.message || 'Erreur lors de la modification du cours');
    }
  }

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

      //  Vérifier que le formateur est propriétaire
      const courseOwnerId = Number(course.id_formateur);
      const currentUserId = Number(userId);
      
      if (courseOwnerId !== currentUserId) {
        throw new ForbiddenException("Vous n'êtes pas autorisé à supprimer ce cours");
      }

      //  VÉRIFIER S'IL Y A DES ÉTUDIANTS INSCRITS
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

      console.log(' Cours supprimé avec succès');
      return { message: 'Cours supprimé avec succès' };
    } catch (error: any) {
      console.error(' Service error:', error);
      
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

  ///partie de documents des cours
  // src/courses/courses.service.ts

// Ajouter ces méthodes dans la classe CoursesService

private formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

async uploadDocument(
  idCours: number,
  file: Express.Multer.File,
  idFormateur: number,
) {
  const supabase = this.supabaseService.getClient();

  try {
    // 1. Vérifier que le cours appartient au formateur
    const { data: course, error: courseError } = await supabase
      .from('cours')
      .select('id_formateur')
      .eq('id_cours', idCours)
      .single();

    if (courseError || !course) {
      throw new NotFoundException(`Cours non trouvé`);
    }

    if (Number(course.id_formateur) !== Number(idFormateur)) {
      throw new ForbiddenException('Accès refusé');
    }

    // 2. Générer un nom unique
    const ext = file.originalname.split('.').pop();
    const fileName = `doc_${idCours}_${Date.now()}.${ext}`;
    const filePath = `course_${idCours}/${fileName}`;

    // 3. Upload dans le bucket
    const { error: uploadError } = await supabase.storage
      .from('course-documents')
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      throw new BadRequestException(`Échec upload: ${uploadError.message}`);
    }

    // 4. URL publique
    const { data: urlData } = supabase.storage
      .from('course-documents')
      .getPublicUrl(filePath);

    // 5. Insérer dans la table DOCUMENT
    const { data: doc, error: insertError } = await supabase
      .from('document')
      .insert({
        id_cours: idCours,
        format_doc: ext?.toUpperCase() || 'UNKNOWN',
        path_doc: urlData.publicUrl,
        nom_doc: file.originalname,
        taille_doc: this.formatFileSize(file.size),
      })
      .select()
      .single();

    if (insertError) {
      // Nettoyer le fichier en cas d'échec DB
      await supabase.storage.from('course-documents').remove([filePath]);
      throw new BadRequestException(`Erreur DB: ${insertError.message}`);
    }

    return {
      message: 'Document ajouté avec succès',
      document: doc,
    };
  } catch (error: any) {
    console.error('Upload document error:', error);
    if (error.status) throw error;
    throw new BadRequestException(error.message || 'Échec upload');
  }
}

async getDocuments(idCours: number) {
  const supabase = this.supabaseService.getClient();

  const { data, error } = await supabase
    .from('document')
    .select('*')
    .eq('id_cours', idCours)
    .order('id_doc', { ascending: false });

  if (error) throw new BadRequestException(error.message);

  return data;
}

async deleteDocument(idCours: number, idDoc: number, idFormateur: number) {
  const supabase = this.supabaseService.getClient();

  try {
    // Vérifier le cours
    const { data: course } = await supabase
      .from('cours')
      .select('id_formateur')
      .eq('id_cours', idCours)
      .single();

    if (!course || Number(course.id_formateur) !== Number(idFormateur)) {
      throw new ForbiddenException('Accès refusé');
    }

    // Récupérer le document
    const { data: doc, error: docError } = await supabase
      .from('document')
      .select('path_doc')
      .eq('id_doc', idDoc)
      .eq('id_cours', idCours)
      .single();

    if (docError || !doc) {
      throw new NotFoundException('Document non trouvé');
    }

    // Extraire le chemin
    const filePath = doc.path_doc.split('/storage/v1/object/public/course-documents/')[1];
    if (!filePath) throw new BadRequestException('URL invalide');

    // Supprimer du storage
    const { error: storageError } = await supabase.storage
      .from('course-documents')
      .remove([filePath]);

    if (storageError) {
      console.warn('Storage delete failed:', storageError);
      // On continue quand même pour supprimer de la DB
    }

    // Supprimer de la DB
    const { error } = await supabase
      .from('document')
      .delete()
      .eq('id_doc', idDoc);

    if (error) throw new BadRequestException(error.message);

    return { message: 'Document supprimé' };
  } catch (error: any) {
    if (error.status) throw error;
    throw new BadRequestException(error.message || 'Échec suppression');
  }
}




// Méthode pour vérifier si un étudiant est inscrit à un cours
async checkEnrollmentStatus(idCours: number, idStudent: number) {
  const supabase = this.supabaseService.getClient();

  const { data, error } = await supabase
    .from('student_cours')
    .select('*')
    .eq('id_cours', idCours)
    .eq('id_student', idStudent)
    .single();

  if (error && error.code !== 'PGRST116') {
    throw new BadRequestException(error.message);
  }

  return {
    isEnrolled: !!data,
    enrollmentData: data || null,
  };
}




async enrollStudent(idCours: number, idStudent: number) {
    const supabase = this.supabaseService.getClient();

    try {
      console.log(' ENROLLMENT - ID Student reçu:', idStudent, typeof idStudent);

      // 0. Vérifier que l'étudiant existe dans la table student
      const { data: studentExists, error: studentError } = await supabase
        .from('student')
        .select('id_compte, id_student')
        .eq('id_compte', idStudent)
        .single();

      if (studentError || !studentExists) {
        console.error(' Étudiant non trouvé:', studentError);
        throw new BadRequestException(
          `Étudiant avec l'ID ${idStudent} non trouvé. Vérifiez que vous êtes bien connecté en tant qu'étudiant.`
        );
      }

      console.log(' Étudiant trouvé:', studentExists);

      // 1. Vérifier que le cours existe et récupérer l'id_formateur
      const { data: course, error: courseError } = await supabase
        .from('cours')
        .select('*, id_formateur, titre_cours') //  Ajouter id_formateur et titre_cours
        .eq('id_cours', idCours)
        .single();

      if (courseError || !course) {
        throw new NotFoundException('Cours non trouvé');
      }

      console.log(' Cours trouvé:', course.titre_cours);

      // 2. Vérifier si déjà inscrit
      const { data: existing } = await supabase
        .from('student_cours')
        .select('*')
        .eq('id_cours', idCours)
        .eq('id_student', studentExists.id_student)
        .single();

      if (existing) {
        throw new BadRequestException('Vous êtes déjà inscrit à ce cours');
      }

      // 3. Pour les cours payants, vérifier le paiement
      if (course.type_cours === 'payant') {
        throw new BadRequestException(
          'Ce cours est payant. Veuillez passer par la page de paiement.',
        );
      }

      console.log(' Tentative d\'inscription:', { id_student: studentExists.id_student, id_cours: idCours });

      // 4. Inscrire l'étudiant (cours gratuit)
      const { data: enrollment, error: enrollError } = await supabase
        .from('student_cours')
        .insert({
          id_student: studentExists.id_student,
          id_cours: idCours,
          date_inscription_cours: new Date().toISOString(),
          statut_cours: 'en_cours',
        })
        .select()
        .single();

      if (enrollError) {
        console.error(' Erreur insertion student_cours:', enrollError);
        throw new BadRequestException(
          `Erreur lors de l'inscription: ${enrollError.message}`,
        );
      }

      console.log(' Inscription réussie:', enrollment);

      // 5. NOUVEAU : Récupérer les informations de l'étudiant pour la notification
      const { data: compteData, error: compteError } = await supabase
        .from('compte')
        .select('nom, prenom')
        .eq('id_compte', idStudent)
        .single();

      const nomEtudiant = compteData 
        ? `${compteData.prenom} ${compteData.nom}` 
        : 'Un étudiant';

      // 6. NOUVEAU : Créer une notification pour le formateur
      if (course.id_formateur) {
        try {
          await this.notificationService.createNotification({
            id_compte: course.id_formateur,
            contenu: `${nomEtudiant} s'est inscrit à votre cours "${course.titre_cours}"`,
            est_lu: false,
          });
          console.log(` Notification envoyée au formateur (ID: ${course.id_formateur})`);
        } catch (notifError) {
          console.error(' Erreur lors de la création de la notification:', notifError);
          // Ne pas bloquer l'inscription si la notification échoue
        }
      }

      return {
        message: 'Inscription réussie',
        enrollment,
      };
    } catch (error: any) {
      console.error(' enrollStudent error:', error);
      if (error.status) throw error;
      throw new BadRequestException(error.message || 'Erreur lors de l\'inscription');
    }
  }
  async paidEnrollStudent(idCours: number, idStudent: number) {
    const supabase = this.supabaseService.getClient();

    try {
      console.log(' ENROLLMENT - ID Student reçu:', idStudent, typeof idStudent);

      // 0. Vérifier que l'étudiant existe dans la table student
      const { data: studentExists, error: studentError } = await supabase
        .from('student')
        .select('id_compte, id_student')
        .eq('id_compte', idStudent)
        .single();

      if (studentError || !studentExists) {
        console.error(' Étudiant non trouvé:', studentError);
        throw new BadRequestException(
          `Étudiant avec l'ID ${idStudent} non trouvé. Vérifiez que vous êtes bien connecté en tant qu'étudiant.`
        );
      }

      console.log(' Étudiant trouvé:', studentExists);

      // 1. Vérifier que le cours existe et récupérer l'id_formateur
      const { data: course, error: courseError } = await supabase
        .from('cours')
        .select('*, id_formateur, titre_cours') //  Ajouter id_formateur et titre_cours
        .eq('id_cours', idCours)
        .single();

      if (courseError || !course) {
        throw new NotFoundException('Cours non trouvé');
      }

      console.log(' Cours trouvé:', course.titre_cours);

      // 2. Vérifier si déjà inscrit
      const { data: existing } = await supabase
        .from('student_cours')
        .select('*')
        .eq('id_cours', idCours)
        .eq('id_student', studentExists.id_student)
        .single();

      if (existing) {
        throw new BadRequestException('Vous êtes déjà inscrit à ce cours');
      }

    
      console.log(' Tentative d\'inscription:', { id_student: studentExists.id_student, id_cours: idCours });

      // 4. Inscrire l'étudiant (cours gratuit)
      const { data: enrollment, error: enrollError } = await supabase
        .from('student_cours')
        .insert({
          id_student: studentExists.id_student,
          id_cours: idCours,
          date_inscription_cours: new Date().toISOString(),
          statut_cours: 'en_cours',
        })
        .select()
        .single();

      if (enrollError) {
        console.error(' Erreur insertion student_cours:', enrollError);
        throw new BadRequestException(
          `Erreur lors de l'inscription: ${enrollError.message}`,
        );
      }

      console.log(' Inscription réussie:', enrollment);

      // 5. NOUVEAU : Récupérer les informations de l'étudiant pour la notification
      const { data: compteData, error: compteError } = await supabase
        .from('compte')
        .select('nom, prenom')
        .eq('id_compte', idStudent)
        .single();

      const nomEtudiant = compteData 
        ? `${compteData.prenom} ${compteData.nom}` 
        : 'Un étudiant';

      // 6. NOUVEAU : Créer une notification pour le formateur
      if (course.id_formateur) {
        try {
          await this.notificationService.createNotification({
            id_compte: course.id_formateur,
            contenu: `${nomEtudiant} s'est inscrit à votre cours "${course.titre_cours}"`,
            est_lu: false,
          });
          console.log(` Notification envoyée au formateur (ID: ${course.id_formateur})`);
        } catch (notifError) {
          console.error(' Erreur lors de la création de la notification:', notifError);
          // Ne pas bloquer l'inscription si la notification échoue
        }
      }

      return {
        message: 'Inscription réussie',
        enrollment,
      };
    } catch (error: any) {
      console.error(' enrollStudent error:', error);
      if (error.status) throw error;
      throw new BadRequestException(error.message || 'Erreur lors de l\'inscription');
    }
  }


// MODIFIER la méthode findOne existante pour inclure le statut d'inscription
// async findOne(id: number, idStudent?: number) {
//   const supabase = this.supabaseService.getClient();

//   // Récupérer le cours avec sa spécialité
//   const { data: cours, error: coursError } = await supabase
//     .from('cours')
//     .select(`
//       *,
//       specialite:id_specialite (
//         id_specialite,
//         intitule_specialite,
//         description_specialite
//       )
//     `)
//     .eq('id_cours', id)
//     .single();

//   if (coursError || !cours) {
//     throw new Error(`Cours avec l'ID ${id} non trouvé`);
//   }

//   // Vérifier si l'étudiant est inscrit
//   let isEnrolled = false;
//   let canAccessContent = false;

//   if (idStudent) {
//     const { data: enrollment } = await supabase
//       .from('student_cours')
//       .select('*')
//       .eq('id_cours', id)
//       .eq('id_student', idStudent)
//       .single();

//     isEnrolled = !!enrollment;
//     canAccessContent = isEnrolled;
//   }

//   return {
//     ...cours,
//     specialite: cours.specialite?.intitule_specialite || 'Non spécifié',
//     isEnrolled,
//     canAccessContent,
//   };
// }


//====== for verifying if student enroller
// Dans courses.service.ts, ajouter cette nouvelle méthode

async getCourseWithEnrollmentStatus(idCours: number, idCompte?: number) {
  const supabase = this.supabaseService.getClient();

  try {
    // 1. Récupérer le cours avec sa spécialité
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
      .eq('id_cours', idCours)
      .single();

    if (coursError || !cours) {
      throw new NotFoundException(`Cours avec l'ID ${idCours} non trouvé`);
    }

    // 2. Initialiser les valeurs par défaut
    let isEnrolled = false;
    let canAccessContent = false;
    let enrollmentData = null;

    // 3. Si un étudiant est connecté, vérifier son inscription
    if (idCompte) {
      // Récupérer l'id_student depuis id_compte
      const { data: student, error: studentError } = await supabase
        .from('student')
        .select('id_student')
        .eq('id_compte', idCompte)
        .single();

      if (!studentError && student) {
        // Vérifier l'inscription
        const { data: enrollment, error: enrollError } = await supabase
          .from('student_cours')
          .select('*')
          .eq('id_cours', idCours)
          .eq('id_student', student.id_student)
          .single();

        if (!enrollError && enrollment) {
          isEnrolled = true;
          canAccessContent = true;
          enrollmentData = enrollment;
        }
      }
    }

    // 4. Retourner toutes les infos
    return {
      ...cours,
      specialite: cours.specialite?.intitule_specialite || 'Non spécifié',
      isEnrolled,
      canAccessContent,
      enrollmentData,
    };
  } catch (error: any) {
    console.error(' getCourseWithEnrollmentStatus error:', error);
    if (error.status) throw error;
    throw new BadRequestException(error.message || 'Erreur lors de la récupération du cours');
  }
}


 /**
   *  Récupérer un cours par ID avec le VRAI nombre d'inscrits
   */
  async findOne(id: number) {
    const supabase = this.supabaseService.getClient();

    console.log(' Recherche de l\'cours ID:', id);

    const { data: cours, error: coursError } = await supabase
      .from('cours')
      .select('*')
      .eq('id_cours', id)
      .single();

    console.log(' cours trouvé:', cours);
    console.log(' Erreur cours:', coursError);

    if (coursError || !cours) {
      console.error('cours non trouvé');
      throw new Error(`cours avec l'ID ${id} non trouvé`);
    }

    //  Récupérer la spécialité
    let specialiteNom = 'Non spécifié';
    if (cours.id_specialite) {
      const { data: specialiteData } = await supabase
        .from('specialite')
        .select('intitule_specialite')
        .eq('id_specialite', cours.id_specialite)
        .single();
      
      if (specialiteData) {
        specialiteNom = specialiteData.intitule_specialite;
      }
    }

    //  Récupérer les infos du formateur
    let formateurData: {
      id_formateur: number;
      prenom: string;
      nom: string;
      ville: string;
      specialite_principale: string;
      annees_experience: number;
      biographie: string;
      type_formateur: string;
      avatar_url?: string;
    } | null = null;

    if (cours.id_formateur) {
      const { data: formateur, error: formateurError } = await supabase
        .from('formateur')
        .select(`
          id_formateur,
          nom_formateur,
          prenom_formateur,
          ville_formateur,
          specialite_principale,
          annees_experience,
          type_formateur,
          biographie_artisanale,
          compte:id_compte (
            avatar_url
          )
        `)
        .eq('id_formateur', cours.id_formateur)
        .single();
      
      console.log(' Formateur trouvé:', formateur);
      console.log(' Erreur formateur:', formateurError);
      
      if (formateur && !formateurError) {
        let avatarUrl: string | undefined = undefined;
        
        // @ts-ignore
        const avatarFromCompte = formateur.compte?.avatar_url;
        
        if (avatarFromCompte) {
          const avatarTrimmed = avatarFromCompte.trim();
          
          if (avatarTrimmed.startsWith('http')) {
            avatarUrl = avatarTrimmed;
          } else if (avatarTrimmed) {
            const { data: urlData } = supabase.storage
              .from('avatar')
              .getPublicUrl(avatarTrimmed);
            avatarUrl = urlData.publicUrl;
          }
        }

        console.log(' Avatar URL:', avatarUrl);

        formateurData = {
          id_formateur: formateur.id_formateur,
          prenom: formateur.prenom_formateur.trim(),
          nom: formateur.nom_formateur.trim(),
          ville: formateur.ville_formateur.trim(),
          specialite_principale: formateur.specialite_principale?.trim() || 'Non spécifié',
          annees_experience: formateur.annees_experience,
          biographie: formateur.biographie_artisanale || '',
          type_formateur: formateur.type_formateur,
          avatar_url: avatarUrl,
        };

        console.log(' Formateur mappé:', formateurData);
      }
    }

    //  Compter les inscriptions RÉELLES depuis student_cours
    const { count, error: countError } = await supabase
      .from('student_cours')
      .select('*', { count: 'exact', head: true })
      .eq('id_cours', id);

    if (countError) {
      console.error(' Erreur comptage inscriptions:', countError);
    }

    const enrolledStudents = count || 0;

    console.log(`cours ${id}:`, {
      nombre_place_max: cours.nombre_place_max,
      enrolledStudents: enrolledStudents,
      placesRestantes: cours.nombre_place_max - enrolledStudents
    });

    const response = {
      ...cours,
      specialite: specialiteNom,
      enrolledStudents: enrolledStudents,
      formateur: formateurData,
    };

    console.log(' Réponse finale:', response);
    return response;
  }



}




