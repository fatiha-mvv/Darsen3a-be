import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';

@Injectable()
export class LessonsService {
  private supabase: SupabaseClient;

constructor(private configService: ConfigService) {
  console.log('🔍 SUPABASE_URL:', this.configService.get<string>('SUPABASE_URL'));
  console.log('🔍 SUPABASE_SERVICE_ROLE_KEY:', this.configService.get<string>('SUPABASE_SERVICE_ROLE_KEY') ? '✅ Défini' : '❌ Non défini');
  
  this.supabase = createClient(
    this.configService.get<string>('SUPABASE_URL') || '',
    this.configService.get<string>('SUPABASE_SERVICE_ROLE_KEY') || '',
  );
}

  // Créer une leçon avec upload de vidéo
  async create(createLessonDto: CreateLessonDto, videoFile?: Express.Multer.File) {
    try {
      let videoUrl: string | undefined;

      // 1. Upload de la vidéo vers Supabase Storage si un fichier est fourni
      if (videoFile) {
        console.log('📤 SERVICE - Uploading video to Supabase:', videoFile.originalname);
        
        const fileName = `lesson_${Date.now()}_${videoFile.originalname}`;
        
        const { data: uploadData, error: uploadError } = await this.supabase.storage
          .from('videos') // Nom de votre bucket Supabase
          .upload(fileName, videoFile.buffer, {
            contentType: videoFile.mimetype,
            upsert: false,
          });

        if (uploadError) {
          console.error('❌ SERVICE - Upload error:', uploadError);
          throw new Error(`Erreur lors de l'upload de la vidéo: ${uploadError.message}`);
        }

        console.log('✅ SERVICE - Video uploaded:', uploadData.path);

        // 2. Récupérer l'URL publique
        const { data: urlData } = this.supabase.storage
          .from('videos')
          .getPublicUrl(fileName);

        videoUrl = urlData.publicUrl;
        console.log('🔗 SERVICE - Public URL:', videoUrl);
      }

      // 3. Insérer la leçon dans la base de données
      const { data, error } = await this.supabase
        .from('lecon')
        .insert({
          id_cours: createLessonDto.id_cours,
          titre_video: createLessonDto.titre_video,
          url_video: videoUrl, // URL Supabase ou undefined
          duree_video: createLessonDto.duree_video,
          description_video: createLessonDto.description_video,
        })
        .select()
        .single();

      if (error) {
        console.error('❌ SERVICE - Database error:', error);
        throw new Error(`Erreur lors de la création de la leçon: ${error.message}`);
      }

      console.log('✅ SERVICE - Lesson created:', data);
      return data;
    } catch (error) {
      console.error('❌ SERVICE - Error in create:', error);
      throw error;
    }
  }

  // Récupérer toutes les leçons
  async findAll() {
    const { data, error } = await this.supabase
      .from('lecon')
      .select('*')
      .order('id_video', { ascending: false });

    if (error) {
      throw new Error(`Erreur lors de la récupération des leçons: ${error.message}`);
    }

    return data;
  }

  // Récupérer toutes les leçons d'un cours
  async findByCourse(id_cours: number) {
    const { data, error } = await this.supabase
      .from('lecon')
      .select('*')
      .eq('id_cours', id_cours)
      .order('id_video', { ascending: true });

    if (error) {
      throw new Error(`Erreur lors de la récupération des leçons: ${error.message}`);
    }

    return data;
  }

  // Récupérer une leçon par ID
  async findOne(id_video: number) {
    const { data, error } = await this.supabase
      .from('lecon')
      .select('*')
      .eq('id_video', id_video)
      .single();

    if (error || !data) {
      throw new NotFoundException(`Leçon avec l'ID ${id_video} non trouvée`);
    }

    return data;
  }

  // Mettre à jour une leçon avec upload de vidéo optionnel
  async update(
    id_video: number,
    updateLessonDto: UpdateLessonDto,
    videoFile?: Express.Multer.File,
  ) {
    try {
      // 1. Récupérer l'ancienne leçon pour supprimer l'ancienne vidéo si nécessaire
      const oldLesson = await this.findOne(id_video);
      let videoUrl = oldLesson.url_video;

      // 2. Si une nouvelle vidéo est fournie
      if (videoFile) {
        console.log('📤 SERVICE - Uploading new video:', videoFile.originalname);

        // Supprimer l'ancienne vidéo si elle existe
        if (oldLesson.url_video) {
          const oldFileName = oldLesson.url_video.split('/').pop();
          if (oldFileName) {
            await this.supabase.storage.from('videos').remove([oldFileName]);
            console.log('🗑️ SERVICE - Old video deleted:', oldFileName);
          }
        }

        // Uploader la nouvelle vidéo
        const fileName = `lesson_${Date.now()}_${videoFile.originalname}`;

        const { data: uploadData, error: uploadError } = await this.supabase.storage
          .from('videos')
          .upload(fileName, videoFile.buffer, {
            contentType: videoFile.mimetype,
            upsert: false,
          });

        if (uploadError) {
          throw new Error(`Erreur lors de l'upload: ${uploadError.message}`);
        }

        const { data: urlData } = this.supabase.storage
          .from('videos')
          .getPublicUrl(fileName);

        videoUrl = urlData.publicUrl;
        console.log('✅ SERVICE - New video uploaded:', videoUrl);
      }

      // 3. Mettre à jour la leçon dans la base de données
      const { data, error } = await this.supabase
        .from('lecon')
        .update({
          ...updateLessonDto,
          url_video: videoUrl,
        })
        .eq('id_video', id_video)
        .select()
        .single();

      if (error) {
        throw new Error(`Erreur lors de la mise à jour: ${error.message}`);
      }

      console.log('✅ SERVICE - Lesson updated:', data);
      return data;
    } catch (error) {
      console.error('❌ SERVICE - Error in update:', error);
      throw error;
    }
  }

  // Supprimer une leçon
  async remove(id_video: number) {
    try {
      // 1. Récupérer la leçon pour supprimer la vidéo associée
      const lesson = await this.findOne(id_video);

      // 2. Supprimer la vidéo du storage si elle existe
      if (lesson.url_video) {
        const fileName = lesson.url_video.split('/').pop();
        if (fileName) {
          const { error: storageError } = await this.supabase.storage
            .from('videos')
            .remove([fileName]);

          if (storageError) {
            console.error('⚠️ SERVICE - Error deleting video:', storageError);
          } else {
            console.log('🗑️ SERVICE - Video deleted:', fileName);
          }
        }
      }

      // 3. Supprimer la leçon de la base de données
      const { error } = await this.supabase
        .from('lecon')
        .delete()
        .eq('id_video', id_video);

      if (error) {
        throw new Error(`Erreur lors de la suppression: ${error.message}`);
      }

      console.log('✅ SERVICE - Lesson deleted:', id_video);
      return { message: 'Leçon supprimée avec succès' };
    } catch (error) {
      console.error('❌ SERVICE - Error in remove:', error);
      throw error;
    }
  }
}