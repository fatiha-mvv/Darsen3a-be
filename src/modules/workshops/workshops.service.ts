import { Injectable, BadRequestException } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';
import { CreateWorkshopDto, UpdateWorkshopDto } from './dto/workshops.dto';

@Injectable()
export class WorkshopsService {
  constructor(private readonly supabaseService: SupabaseService) {}

  /**
   * ✅ NOUVELLE MÉTHODE: Inscription d'un étudiant à un atelier gratuit
   */
  async enrollStudent(idAtelier: number, idStudent: number) {
    const supabase = this.supabaseService.getClient();

    try {
      console.log('🎯 Inscription:', { idAtelier, idStudent });

      // ✅ ÉTAPE 1: Vérifier que l'atelier existe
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
        prix: atelier.prix_atelier 
      });

      // ✅ ÉTAPE 2: Vérifier que l'atelier est gratuit
      if (atelier.prix_atelier !== 0) {
        throw new BadRequestException('Seuls les ateliers gratuits permettent une inscription directe');
      }

      // ✅ ÉTAPE 3: Vérifier qu'il reste des places
      const { count: inscriptionsCount } = await supabase
        .from('student_atelier')
        .select('*', { count: 'exact', head: true })
        .eq('id_atelier', idAtelier);

      const placesRestantes = atelier.nombre_place_max - (inscriptionsCount || 0);

      console.log('🪑 Places:', { 
        max: atelier.nombre_place_max, 
        occupées: inscriptionsCount || 0,
        restantes: placesRestantes 
      });

      if (placesRestantes <= 0) {
        throw new BadRequestException('Atelier complet, aucune place disponible');
      }

      // ✅ ÉTAPE 4: Vérifier que l'étudiant existe
      const { data: student, error: studentError } = await supabase
        .from('student')
        .select('id_student')
        .eq('id_student', idStudent)
        .single();

      if (studentError || !student) {
        throw new BadRequestException('Étudiant non trouvé');
      }

      // ✅ ÉTAPE 5: Vérifier que l'étudiant n'est pas déjà inscrit
      const { data: existingEnrollment, error: checkError } = await supabase
        .from('student_atelier')
        .select('*')
        .eq('id_student', idStudent)
        .eq('id_atelier', idAtelier)
        .single();

      if (existingEnrollment) {
        throw new BadRequestException('Vous êtes déjà inscrit à cet atelier');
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
          id_student: idStudent,
          id_atelier: idAtelier,
          date_inscription: dateInscription,
          atelier: {
            titre: atelier.titre_atelier,
            date_debut: atelier.date_debut_atelier,
            adresse: atelier.adresse_atelier,
          },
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

  async create(dto: CreateWorkshopDto, image?: Express.Multer.File) {
    const supabase = this.supabaseService.getClient();

    try {
      let imageUrl: string | null = null;

      // Upload de l'image si fournie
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


    const ateliersWithEnrollment = await Promise.all(
      ateliers.map(async (atelier) => {
        const { count, error: countError } = await supabase
          .from('student_atelier')
          .select('*', { count: 'exact', head: true })
          .eq('id_atelier', atelier.id_atelier);

        return {
          ...atelier,
          specialite: atelier.specialite?.intitule_specialite || 'Non spécifié',
          enrolledStudents: count || 0,
        };
      })
    );

    return ateliersWithEnrollment;
  }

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

    const { count } = await supabase
      .from('student_atelier')
      .select('*', { count: 'exact', head: true })
      .eq('id_atelier', id);

    const response = {
      ...atelier,
      specialite: specialiteNom,
      enrolledStudents: count || 0,
      formateur: formateurData,
    };

    console.log('✅ Réponse finale:', response);
    return response;
  }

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