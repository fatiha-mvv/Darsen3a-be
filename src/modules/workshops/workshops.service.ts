import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';
import { CreateWorkshopDto, UpdateWorkshopDto } from './dto/workshops.dto';

@Injectable()
export class WorkshopsService {
  constructor(private readonly supabaseService: SupabaseService) {}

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

      // ✅ NE PAS inclure id_atelier ici (il sera auto-généré)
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

    // Récupérer les ateliers avec leurs spécialités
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

    // Récupérer le nombre d'inscrits pour chaque atelier
    const ateliersWithEnrollment = await Promise.all(
      ateliers.map(async (atelier) => {
        const { count, error: countError } = await supabase
          .from('inscription')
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

    // Récupérer l'atelier avec sa spécialité
    const { data: atelier, error: atelierError } = await supabase
      .from('atelier')
      .select(`
        *,
        specialite:id_specialite (
          intitule_specialite
        )
      `)
      .eq('id_atelier', id)
      .single();

    if (atelierError || !atelier) {
      throw new Error(`Atelier avec l'ID ${id} non trouvé`);
    }

    // Récupérer le nombre d'inscrits
    const { count, error: countError } = await supabase
      .from('inscription')
      .select('*', { count: 'exact', head: true })
      .eq('id_atelier', id);

    return {
      ...atelier,
      specialite: atelier.specialite?.intitule_specialite || 'Non spécifié',
      enrolledStudents: count || 0,
    };
  }

  async update(id: number, dto: UpdateWorkshopDto, userId: number, image?: Express.Multer.File) {
    const supabase = this.supabaseService.getClient();

    try {
      // Vérifier que l'atelier existe et appartient au formateur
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
      
      // ✅ FIX: Convertir les deux en nombre pour comparaison
      const workshopOwnerId = Number(workshop.id_formateur);
      const currentUserId = Number(userId);
      
      console.log('  - Après conversion:', workshopOwnerId, '===', currentUserId, '?', workshopOwnerId === currentUserId);

      if (workshopOwnerId !== currentUserId) {
        throw new Error("Vous n'êtes pas autorisé à modifier cet atelier");
      }

      let imageUrl: string | undefined = undefined;

      // Upload de la nouvelle image si fournie
      if (image) {
        // Supprimer l'ancienne image si elle existe
        if (workshop.image_url) {
          const oldFileName = workshop.image_url.split('/').pop();
          if (oldFileName) {
            await supabase.storage
              .from('workshop')
              .remove([oldFileName]);
          }
        }

        // Upload de la nouvelle image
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

        // Obtenir l'URL publique
        const { data: urlData } = supabase.storage
          .from('workshop')
          .getPublicUrl(fileName);

        imageUrl = urlData.publicUrl;
      }

      // Préparer les données à mettre à jour
      const updateData = { ...dto };
      if (imageUrl) {
        updateData.image_url = imageUrl;
      }

      // Mettre à jour l'atelier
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
      // Vérifier que l'atelier existe et appartient au formateur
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
      
      // ✅ FIX: Convertir les deux en nombre pour comparaison
      const workshopOwnerId = parseInt(workshop.id_formateur);
      const currentUserId = Number(userId);
      
      console.log('  - Après conversion:', workshopOwnerId, '===', currentUserId, '?', workshopOwnerId === currentUserId);

      if (workshopOwnerId !== currentUserId) {
        throw new Error("Vous n'êtes pas autorisé à supprimer cet atelier");
      }

      // Vérifier s'il y a des inscriptions
      const { count } = await supabase
        .from('inscription')
        .select('*', { count: 'exact', head: true })
        .eq('id_atelier', id);

      if (count && count > 0) {
        throw new Error('Impossible de supprimer un atelier avec des inscriptions');
      }

      // Supprimer l'image du storage si elle existe
      if (workshop.image_url) {
        const fileName = workshop.image_url.split('/').pop();
        if (fileName) {
          await supabase.storage
            .from('workshop')
            .remove([fileName]);
        }
      }

      // Supprimer l'atelier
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