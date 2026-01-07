import { Injectable, BadRequestException } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';
import { CreateWorkshopDto, UpdateWorkshopDto } from './dto/workshops.dto';

@Injectable()
export class WorkshopsService {
  constructor(private readonly supabaseService: SupabaseService) {}

  /**
   * ✅ Inscription d'un étudiant à un atelier gratuit
   * @param idAtelier - ID de l'atelier
   * @param idCompte - ID du compte (qui sera converti en id_student)
   */
  async enrollStudent(idAtelier: number, idCompte: number) {
    const supabase = this.supabaseService.getClient();

    try {
      console.log('🎯 Inscription:', { idAtelier, idCompte });

      // ✅ ÉTAPE 1: Récupérer l'id_student depuis id_compte
      const { data: studentData, error: studentLookupError } = await supabase
        .from('student')
        .select('id_student')
        .eq('id_compte', idCompte)
        .single();

      if (studentLookupError || !studentData) {
        console.error('❌ Étudiant non trouvé pour id_compte:', idCompte);
        throw new BadRequestException('Profil étudiant non trouvé. Veuillez contacter le support.');
      }

      const idStudent = studentData.id_student;
      console.log('✅ ID Student trouvé:', idStudent);

      // ✅ ÉTAPE 2: Vérifier que l'atelier existe
      const { data: atelier, error: atelierError } = await supabase
        .from('atelier')
        .select('*')
        .eq('id_atelier', idAtelier)
        .single();

      if (atelierError || !atelier) {
        throw new BadRequestException(`Atelier avec l'ID ${idAtelier} non trouvé`);
      }

      console.log('📋 Atelier:', { 
        id: atelier.id_atelier, 
        titre: atelier.titre_atelier,
        prix: atelier.prix_atelier,
        nombre_place_max: atelier.nombre_place_max
      });

      // ✅ ÉTAPE 3: Vérifier que l'atelier est gratuit
      if (atelier.prix_atelier !== 0) {
        throw new BadRequestException('Seuls les ateliers gratuits permettent une inscription directe');
      }

      // ✅ ÉTAPE 4: Compter les inscriptions RÉELLES depuis student_atelier
      const { count: inscriptionsCount, error: countError } = await supabase
        .from('student_atelier')
        .select('*', { count: 'exact', head: true })
        .eq('id_atelier', idAtelier);

      if (countError) {
        console.error('❌ Erreur comptage inscriptions:', countError);
        throw new BadRequestException('Erreur lors de la vérification des places');
      }

      const placesOccupees = inscriptionsCount || 0;
      const placesRestantes = atelier.nombre_place_max - placesOccupees;

      console.log('🪑 Places:', { 
        max: atelier.nombre_place_max, 
        occupées: placesOccupees,
        restantes: placesRestantes 
      });

      if (placesRestantes <= 0) {
        throw new BadRequestException('Atelier complet, aucune place disponible');
      }

      // ✅ ÉTAPE 5: Vérifier que l'étudiant n'est pas déjà inscrit
      const { data: existingEnrollment } = await supabase
        .from('student_atelier')
        .select('*')
        .eq('id_student', idStudent)
        .eq('id_atelier', idAtelier)
        .maybeSingle();

      if (existingEnrollment) {
        return {
          success: true,
          message: 'Vous êtes déjà inscrit à cet atelier',
          data: {
            id_atelier: idAtelier,
            titre_atelier: atelier.titre_atelier,
            already_enrolled: true,
          },
        };
      }

      // ✅ ÉTAPE 6: Créer l'inscription
      const dateInscription = new Date().toISOString().split('T')[0];

      const { data: enrollment, error: enrollError } = await supabase
        .from('student_atelier')
        .insert([
          {
            id_student: idStudent,
            id_atelier: idAtelier,
            date_student_atelier: dateInscription,
          },
        ])
        .select();

      if (enrollError) {
        console.error('❌ Erreur inscription:', enrollError);
        throw new BadRequestException(`Erreur lors de l'inscription: ${enrollError.message}`);
      }

      console.log('✅ Inscription réussie:', enrollment[0]);

      return {
        success: true,
        message: 'Inscription réussie à l\'atelier gratuit',
        data: {
          id_atelier: idAtelier,
          titre_atelier: atelier.titre_atelier,
          already_enrolled: false,
        },
      };

    } catch (error: any) {
      console.error('❌ Service enrollStudent error:', error);
      
      if (error instanceof BadRequestException) {
        throw error;
      }
      
      throw new BadRequestException(error.message || 'Erreur lors de l\'inscription');
    }
  }

    /**
   * ✅ Inscription d'un étudiant à un atelier gratuit
   * @param idAtelier - ID de l'atelier
   * @param idCompte - ID du compte (qui sera converti en id_student)
   */
  async paidEnrollStudent(idAtelier: number, idCompte: number) {
    const supabase = this.supabaseService.getClient();

    try {
      console.log('🎯 Inscription:', { idAtelier, idCompte });

      // ✅ ÉTAPE 1: Récupérer l'id_student depuis id_compte
      const { data: studentData, error: studentLookupError } = await supabase
        .from('student')
        .select('id_student')
        .eq('id_compte', idCompte)
        .single();

      if (studentLookupError || !studentData) {
        console.error('❌ Étudiant non trouvé pour id_compte:', idCompte);
        throw new BadRequestException('Profil étudiant non trouvé. Veuillez contacter le support.');
      }

      const idStudent = studentData.id_student;
      console.log('✅ ID Student trouvé:', idStudent);

      // ✅ ÉTAPE 2: Vérifier que l'atelier existe
      const { data: atelier, error: atelierError } = await supabase
        .from('atelier')
        .select('*')
        .eq('id_atelier', idAtelier)
        .single();

      if (atelierError || !atelier) {
        throw new BadRequestException(`Atelier avec l'ID ${idAtelier} non trouvé`);
      }

      console.log('📋 Atelier:', { 
        id: atelier.id_atelier, 
        titre: atelier.titre_atelier,
        prix: atelier.prix_atelier,
        nombre_place_max: atelier.nombre_place_max
      });

     
      // ✅ ÉTAPE 4: Compter les inscriptions RÉELLES depuis student_atelier
      const { count: inscriptionsCount, error: countError } = await supabase
        .from('student_atelier')
        .select('*', { count: 'exact', head: true })
        .eq('id_atelier', idAtelier);

      if (countError) {
        console.error('❌ Erreur comptage inscriptions:', countError);
        throw new BadRequestException('Erreur lors de la vérification des places');
      }

      const placesOccupees = inscriptionsCount || 0;
      const placesRestantes = atelier.nombre_place_max - placesOccupees;

      console.log('🪑 Places:', { 
        max: atelier.nombre_place_max, 
        occupées: placesOccupees,
        restantes: placesRestantes 
      });

      if (placesRestantes <= 0) {
        throw new BadRequestException('Atelier complet, aucune place disponible');
      }

      // ✅ ÉTAPE 5: Vérifier que l'étudiant n'est pas déjà inscrit
      const { data: existingEnrollment } = await supabase
        .from('student_atelier')
        .select('*')
        .eq('id_student', idStudent)
        .eq('id_atelier', idAtelier)
        .maybeSingle();

      if (existingEnrollment) {
        return {
          success: true,
          message: 'Vous êtes déjà inscrit à cet atelier',
          data: {
            id_atelier: idAtelier,
            titre_atelier: atelier.titre_atelier,
            already_enrolled: true,
          },
        };
      }

      // ✅ ÉTAPE 6: Créer l'inscription
      const dateInscription = new Date().toISOString().split('T')[0];

      const { data: enrollment, error: enrollError } = await supabase
        .from('student_atelier')
        .insert([
          {
            id_student: idStudent,
            id_atelier: idAtelier,
            date_student_atelier: dateInscription,
          },
        ])
        .select();

      if (enrollError) {
        console.error('❌ Erreur inscription:', enrollError);
        throw new BadRequestException(`Erreur lors de l'inscription: ${enrollError.message}`);
      }

      console.log('✅ Inscription réussie:', enrollment[0]);

      return {
        success: true,
        message: 'Inscription réussie à l\'atelier payant',
        data: {
          id_atelier: idAtelier,
          titre_atelier: atelier.titre_atelier,
          already_enrolled: false,
        },
      };

    } catch (error: any) {
      console.error('❌ Service enrollStudent error:', error);
      
      if (error instanceof BadRequestException) {
        throw error;
      }
      
      throw new BadRequestException(error.message || 'Erreur lors de l\'inscription');
    }
  }

  /**
   * ✅ Créer un atelier
   */
  async create(dto: CreateWorkshopDto, image?: Express.Multer.File) {
    const supabase = this.supabaseService.getClient();

    try {
      let imageUrl: string | null = null;

      if (image) {
        const timestamp = Date.now();
        const fileName = `workshop_${timestamp}_${image.originalname}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('workshop')
          .upload(fileName, image.buffer, {
            contentType: image.mimetype,
            upsert: false,
          });

        if (uploadError) {
          console.error('Erreur upload image:', uploadError);
          throw new Error(`Erreur lors de l'upload de l'image: ${uploadError.message}`);
        }

        const { data: urlData } = supabase.storage
          .from('workshop')
          .getPublicUrl(fileName);

        imageUrl = urlData.publicUrl;
      }

      const dateCreation = dto.date_creation_atelier || new Date().toISOString().split('T')[0];

      const { data, error } = await supabase
        .from('atelier')
        .insert([
          {
            id_formateur: dto.id_formateur,
            id_specialite: dto.id_specialite,
            titre_atelier: dto.titre_atelier,
            description_atelier: dto.description_atelier,
            date_debut_atelier: dto.date_debut_atelier,
            date_fin_atelier: dto.date_fin_atelier,
            adresse_atelier: dto.adresse_atelier,
            nombre_place_max: dto.nombre_place_max,
            niveau_atelier: dto.niveau_atelier,
            prix_atelier: dto.prix_atelier,
            type_atelier: dto.type_atelier,
            date_creation_atelier: dateCreation,
            image_url: imageUrl,
          },
        ])
        .select();

      if (error) {
        console.error('❌ Erreur Supabase:', error);
        throw new Error(error.message);
      }

      console.log('✅ Atelier créé:', data[0]);
      return { message: 'Atelier créé avec succès', data: data[0] };
    } catch (error: any) {
      console.error('❌ Service error:', error);
      throw new Error(error.message || 'Erreur lors de la création de l\'atelier');
    }
  }

  /**
   * ✅ Récupérer tous les ateliers d'un formateur avec le VRAI nombre d'inscrits
   */
  async findAllByTrainer(idFormateur: number) {
    const supabase = this.supabaseService.getClient();

    const { data: ateliers, error: ateliersError } = await supabase
      .from('atelier')
      .select(`
        *,
        specialite:id_specialite (
          intitule_specialite
        )
      `)
      .eq('id_formateur', idFormateur)
      .order('date_debut_atelier', { ascending: false });

    if (ateliersError) {
      throw new Error(ateliersError.message);
    }

    // ✅ Pour chaque atelier, compter les inscriptions RÉELLES depuis student_atelier
    const ateliersWithEnrollment = await Promise.all(
      ateliers.map(async (atelier) => {
        const { count, error: countError } = await supabase
          .from('student_atelier')
          .select('*', { count: 'exact', head: true })
          .eq('id_atelier', atelier.id_atelier);

        const enrolledStudents = count || 0;

        console.log(`Atelier ${atelier.id_atelier} "${atelier.titre_atelier}":`, {
          nombre_place_max: atelier.nombre_place_max,
          enrolledStudents: enrolledStudents,
          placesRestantes: atelier.nombre_place_max - enrolledStudents
        });

        return {
          ...atelier,
          specialite: atelier.specialite?.intitule_specialite || 'Non spécifié',
          enrolledStudents: enrolledStudents,
        };
      })
    );

    return ateliersWithEnrollment;
  }

  /**
   * ✅ Récupérer un atelier par ID avec le VRAI nombre d'inscrits
   */
  async findOne(id: number) {
    const supabase = this.supabaseService.getClient();

    console.log('🔍 Recherche de l\'atelier ID:', id);

    const { data: atelier, error: atelierError } = await supabase
      .from('atelier')
      .select('*')
      .eq('id_atelier', id)
      .single();

    console.log('📊 Atelier trouvé:', atelier);
    console.log('❌ Erreur atelier:', atelierError);

    if (atelierError || !atelier) {
      console.error('❌ Atelier non trouvé');
      throw new Error(`Atelier avec l'ID ${id} non trouvé`);
    }

    // ✅ Récupérer la spécialité
    let specialiteNom = 'Non spécifié';
    if (atelier.id_specialite) {
      const { data: specialiteData } = await supabase
        .from('specialite')
        .select('intitule_specialite')
        .eq('id_specialite', atelier.id_specialite)
        .single();
      
      if (specialiteData) {
        specialiteNom = specialiteData.intitule_specialite;
      }
    }

    // ✅ Récupérer les infos du formateur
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

    if (atelier.id_formateur) {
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
        .eq('id_formateur', atelier.id_formateur)
        .single();
      
      console.log('👤 Formateur trouvé:', formateur);
      console.log('❌ Erreur formateur:', formateurError);
      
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

        console.log('🖼️ Avatar URL:', avatarUrl);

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

        console.log('✅ Formateur mappé:', formateurData);
      }
    }

    // ✅ Compter les inscriptions RÉELLES depuis student_atelier
    const { count, error: countError } = await supabase
      .from('student_atelier')
      .select('*', { count: 'exact', head: true })
      .eq('id_atelier', id);

    if (countError) {
      console.error('❌ Erreur comptage inscriptions:', countError);
    }

    const enrolledStudents = count || 0;

    console.log(`📊 Atelier ${id}:`, {
      nombre_place_max: atelier.nombre_place_max,
      enrolledStudents: enrolledStudents,
      placesRestantes: atelier.nombre_place_max - enrolledStudents
    });

    const response = {
      ...atelier,
      specialite: specialiteNom,
      enrolledStudents: enrolledStudents,
      formateur: formateurData,
    };

    console.log('✅ Réponse finale:', response);
    return response;
  }

  /**
   * ✅ Modifier un atelier
   */
  async update(id: number, dto: UpdateWorkshopDto, userId: number, image?: Express.Multer.File) {
    const supabase = this.supabaseService.getClient();

    try {
      const { data: workshop, error: fetchError } = await supabase
        .from('atelier')
        .select('*')
        .eq('id_atelier', id)
        .single();

      if (fetchError || !workshop) {
        throw new Error(`Atelier avec l'ID ${id} non trouvé`);
      }

      console.log('🔍 UPDATE - Comparaison IDs:');
      console.log('  - Workshop id_formateur:', workshop.id_formateur, typeof workshop.id_formateur);
      console.log('  - User ID:', userId, typeof userId);
      
      const workshopOwnerId = parseInt(workshop.id_formateur);
      const currentUserId = Number(userId);
      
      console.log('  - Après conversion:', workshopOwnerId, '===', currentUserId, '?', workshopOwnerId === currentUserId);

      if (workshopOwnerId !== currentUserId) {
        throw new Error("Vous n'êtes pas autorisé à modifier cet atelier");
      }

      let imageUrl: string | undefined = undefined;

      if (image) {
        if (workshop.image_url) {
          const oldFileName = workshop.image_url.split('/').pop();
          if (oldFileName) {
            await supabase.storage
              .from('workshop')
              .remove([oldFileName]);
          }
        }

        const timestamp = Date.now();
        const fileName = `workshop_${timestamp}_${image.originalname}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('workshop')
          .upload(fileName, image.buffer, {
            contentType: image.mimetype,
            upsert: false,
          });

        if (uploadError) {
          throw new Error(`Erreur lors de l'upload de l'image: ${uploadError.message}`);
        }

        const { data: urlData } = supabase.storage
          .from('workshop')
          .getPublicUrl(fileName);

        imageUrl = urlData.publicUrl;
      }

      const updateData = { ...dto };
      if (imageUrl) {
        updateData.image_url = imageUrl;
      }

      const { data, error } = await supabase
        .from('atelier')
        .update(updateData)
        .eq('id_atelier', id)
        .select();

      if (error) {
        throw new Error(error.message);
      }

      console.log('✅ Atelier modifié avec succès:', data[0]);
      return { message: 'Atelier modifié avec succès', data: data[0] };
    } catch (error: any) {
      console.error('❌ Service error:', error);
      throw new Error(error.message || 'Erreur lors de la modification de l\'atelier');
    }
  }

  /**
   * ✅ Supprimer un atelier
   */
  async remove(id: number, userId: number) {
    const supabase = this.supabaseService.getClient();

    try {
      const { data: workshop, error: fetchError } = await supabase
        .from('atelier')
        .select('*')
        .eq('id_atelier', id)
        .single();

      if (fetchError || !workshop) {
        throw new Error(`Atelier avec l'ID ${id} non trouvé`);
      }

      console.log('🔍 DELETE - Comparaison IDs:');
      console.log('  - Workshop id_formateur:', workshop.id_formateur, typeof workshop.id_formateur);
      console.log('  - User ID:', userId, typeof userId);
      
      const workshopOwnerId = parseInt(workshop.id_formateur);
      const currentUserId = Number(userId);
      
      console.log('  - Après conversion:', workshopOwnerId, '===', currentUserId, '?', workshopOwnerId === currentUserId);

      if (workshopOwnerId !== currentUserId) {
        throw new Error("Vous n'êtes pas autorisé à supprimer cet atelier");
      }

      const { count } = await supabase
        .from('student_atelier')
        .select('*', { count: 'exact', head: true })
        .eq('id_atelier', id);

      if (count && count > 0) {
        throw new Error('Impossible de supprimer un atelier avec des inscriptions');
      }

      if (workshop.image_url) {
        const fileName = workshop.image_url.split('/').pop();
        if (fileName) {
          await supabase.storage
            .from('workshop')
            .remove([fileName]);
        }
      }

      const { error } = await supabase
        .from('atelier')
        .delete()
        .eq('id_atelier', id);

      if (error) {
        throw new Error(error.message);
      }

      console.log('✅ Atelier supprimé avec succès');
      return { message: 'Atelier supprimé avec succès' };
    } catch (error: any) {
      console.error('❌ Service error:', error);
      throw new Error(error.message || 'Erreur lors de la suppression de l\'atelier');
    }
  }
}