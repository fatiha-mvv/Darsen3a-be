// import { Injectable, BadRequestException } from '@nestjs/common';
// import { SupabaseService } from '../../supabase/supabase.service';
// import { CreateEbookDto } from './dto/create-ebook.dto';

// @Injectable()
// export class EbookService {
//   constructor(private readonly supabaseService: SupabaseService) {}

//   async createEbook(
//     createEbookDto: CreateEbookDto,
//     miniatureFile?: Express.Multer.File,
//     ebookFile?: Express.Multer.File
//   ) {
//     const client = this.supabaseService.getClient();

//     try {
//       console.log('Service - miniatureFile:', miniatureFile?.originalname);
//       console.log('Service - ebookFile:', ebookFile?.originalname);

//       // Validate required fields
//       const requiredFields = [
//         'id_formateur',
//         'id_specialite',
//         'titre_ebook',
//         'description_ebook',
//         'langue_ebook',
//         'nombre_page_ebook',
//         'format_ebook',
//         'type_ebook',
//         'niveau_ebook',
//       ];
//       for (const field of requiredFields) {
//         if (!createEbookDto[field]) {
//           throw new BadRequestException(`Le champ ${field} est requis`);
//         }
//       }

//       // Validate id_formateur exists
//       const { data: formateur, error: formateurError } = await client
//         .from('formateur')
//         .select('id_formateur')
//         .eq('id_formateur', parseInt(createEbookDto.id_formateur))
//         .single();

//       if (formateurError || !formateur) {
//         console.error('Formateur error:', formateurError);
//         throw new BadRequestException('Formateur non trouvé');
//       }

//       // Validate id_specialite exists
//       const { data: specialite, error: specialiteError } = await client
//         .from('specialite')
//         .select('id_specialite')
//         .eq('id_specialite', parseInt(createEbookDto.id_specialite))
//         .single();

//       if (specialiteError || !specialite) {
//         console.error('Specialite error:', specialiteError);
//         throw new BadRequestException('Spécialité non trouvée');
//       }

//       // Handle thumbnail upload
//       let miniatureUrl = '';
//       if (miniatureFile) {
//         console.log('Uploading thumbnail...');
//         const fileExtension = miniatureFile.originalname.split('.').pop();
//         const fileName = `ebook-thumbnail-${Date.now()}.${fileExtension}`;

//         const { error: uploadError } = await client.storage
//           .from('ebooks-thumbnails')
//           .upload(fileName, miniatureFile.buffer, {
//             contentType: miniatureFile.mimetype,
//             upsert: true,
//           });

//         if (uploadError) {
//           console.error('Thumbnail upload error:', uploadError);
//           throw new BadRequestException(`Erreur lors de l'upload de la miniature: ${uploadError.message}`);
//         }

//         const { data: publicUrlData } = client.storage
//           .from('ebooks-thumbnails')
//           .getPublicUrl(fileName);

//         miniatureUrl = publicUrlData.publicUrl;
//         console.log('Thumbnail uploaded:', miniatureUrl);
//       }

//       // Handle eBook file upload
//       let ebookFileUrl = '';
//       if (ebookFile) {
//         console.log('Uploading ebook file...');
//         const fileExtension = ebookFile.originalname.split('.').pop();
//         const fileName = `ebook-file-${Date.now()}.${fileExtension}`;

//         const { error: uploadError } = await client.storage
//           .from('ebooks-files')
//           .upload(fileName, ebookFile.buffer, {
//             contentType: ebookFile.mimetype,
//             upsert: true,
//           });

//         if (uploadError) {
//           console.error('Ebook file upload error:', uploadError);
//           throw new BadRequestException(`Erreur lors de l'upload du fichier e-book: ${uploadError.message}`);
//         }

//         const { data: publicUrlData } = client.storage
//           .from('ebooks-files')
//           .getPublicUrl(fileName);

//         ebookFileUrl = publicUrlData.publicUrl;
//         console.log('Ebook file uploaded:', ebookFileUrl);
//       }

//       // Insert eBook into database
//       const ebookData = {
//         id_formateur: parseInt(createEbookDto.id_formateur),
//         id_specialite: parseInt(createEbookDto.id_specialite),
//         titre_ebook: createEbookDto.titre_ebook,
//         description_ebook: createEbookDto.description_ebook,
//         langue_ebook: createEbookDto.langue_ebook,
//         date_publication_ebook: createEbookDto.date_publication_ebook || null,
//         nombre_page_ebook: parseInt(createEbookDto.nombre_page_ebook),
//         format_ebook: createEbookDto.format_ebook,
//         taille_ebook: createEbookDto.taille_ebook || null,
//         miniature_ebook: miniatureUrl,
//         ebook_file: ebookFileUrl,
//         type_ebook: createEbookDto.type_ebook,
//         prix_ebook: createEbookDto.type_ebook === 'payant' ? createEbookDto.prix_ebook || 0 : 0,
//         niveau_ebook: createEbookDto.niveau_ebook,
//       };

//       console.log('Inserting ebook data:', ebookData);

//       const { data: ebook, error: ebookError } = await client
//         .from('ebook')
//         .insert([ebookData])
//         .select()
//         .single();

//       if (ebookError) {
//         console.error('Database insert error:', ebookError);
//         throw new BadRequestException(`Erreur lors de l'enregistrement de l'e-book: ${ebookError.message}`);
//       }

//       console.log('Ebook created successfully:', ebook);
//       return ebook;
//     } catch (error: any) {
//       console.error('Service error:', error);
//       throw new BadRequestException(`Erreur lors de la création de l'e-book: ${error.message}`);
//     }
//   }

//   async updateEbook(
//     ebookId: number,
//     updateEbookDto: CreateEbookDto,
//     miniatureFile?: Express.Multer.File,
//     ebookFile?: Express.Multer.File
//   ) {
//     const client = this.supabaseService.getClient();

//     try {
//       console.log('Service - Updating ebook ID:', ebookId);
//       console.log('Service - miniatureFile:', miniatureFile?.originalname);
//       console.log('Service - ebookFile:', ebookFile?.originalname);

//       // Validate required fields
//       const requiredFields = [
//         'id_formateur',
//         'id_specialite',
//         'titre_ebook',
//         'description_ebook',
//         'langue_ebook',
//         'nombre_page_ebook',
//         'format_ebook',
//         'type_ebook',
//         'niveau_ebook',
//       ];
//       for (const field of requiredFields) {
//         if (!updateEbookDto[field]) {
//           throw new BadRequestException(`Le champ ${field} est requis`);
//         }
//       }

//       // Check if ebook exists and belongs to the formateur
//       const { data: existingEbook, error: fetchError } = await client
//         .from('ebook')
//         .select('*')
//         .eq('id_ebook', ebookId)
//         .eq('id_formateur', parseInt(updateEbookDto.id_formateur))
//         .single();

//       if (fetchError || !existingEbook) {
//         console.error('Ebook fetch error:', fetchError);
//         throw new BadRequestException('E-book non trouvé ou accès non autorisé');
//       }

//       // Validate id_specialite exists
//       const { data: specialite, error: specialiteError } = await client
//         .from('specialite')
//         .select('id_specialite')
//         .eq('id_specialite', parseInt(updateEbookDto.id_specialite))
//         .single();

//       if (specialiteError || !specialite) {
//         console.error('Specialite error:', specialiteError);
//         throw new BadRequestException('Spécialité non trouvée');
//       }

//       // Handle thumbnail upload (only if new file provided)
//       let miniatureUrl = existingEbook.miniature_ebook;
//       if (miniatureFile) {
//         console.log('Uploading new thumbnail...');
//         const fileExtension = miniatureFile.originalname.split('.').pop();
//         const fileName = `ebook-thumbnail-${Date.now()}.${fileExtension}`;

//         const { error: uploadError } = await client.storage
//           .from('ebooks-thumbnails')
//           .upload(fileName, miniatureFile.buffer, {
//             contentType: miniatureFile.mimetype,
//             upsert: true,
//           });

//         if (uploadError) {
//           console.error('Thumbnail upload error:', uploadError);
//           throw new BadRequestException(`Erreur lors de l'upload de la miniature: ${uploadError.message}`);
//         }

//         const { data: publicUrlData } = client.storage
//           .from('ebooks-thumbnails')
//           .getPublicUrl(fileName);

//         miniatureUrl = publicUrlData.publicUrl;
//         console.log('New thumbnail uploaded:', miniatureUrl);

//         // Delete old thumbnail
//         if (existingEbook.miniature_ebook) {
//           const oldFileName = existingEbook.miniature_ebook.split('/').pop();
//           if (oldFileName) {
//             await client.storage.from('ebooks-thumbnails').remove([oldFileName]);
//           }
//         }
//       }

//       // Handle eBook file upload (only if new file provided)
//       let ebookFileUrl = existingEbook.ebook_file;
//       if (ebookFile) {
//         console.log('Uploading new ebook file...');
//         const fileExtension = ebookFile.originalname.split('.').pop();
//         const fileName = `ebook-file-${Date.now()}.${fileExtension}`;

//         const { error: uploadError } = await client.storage
//           .from('ebooks-files')
//           .upload(fileName, ebookFile.buffer, {
//             contentType: ebookFile.mimetype,
//             upsert: true,
//           });

//         if (uploadError) {
//           console.error('Ebook file upload error:', uploadError);
//           throw new BadRequestException(`Erreur lors de l'upload du fichier e-book: ${uploadError.message}`);
//         }

//         const { data: publicUrlData } = client.storage
//           .from('ebooks-files')
//           .getPublicUrl(fileName);

//         ebookFileUrl = publicUrlData.publicUrl;
//         console.log('New ebook file uploaded:', ebookFileUrl);

//         // Delete old file
//         if (existingEbook.ebook_file) {
//           const oldFileName = existingEbook.ebook_file.split('/').pop();
//           if (oldFileName) {
//             await client.storage.from('ebooks-files').remove([oldFileName]);
//           }
//         }
//       }

//       // Update eBook in database
//       const updateData = {
//         id_specialite: parseInt(updateEbookDto.id_specialite),
//         titre_ebook: updateEbookDto.titre_ebook,
//         description_ebook: updateEbookDto.description_ebook,
//         langue_ebook: updateEbookDto.langue_ebook,
//         date_publication_ebook: updateEbookDto.date_publication_ebook || null,
//         nombre_page_ebook: parseInt(updateEbookDto.nombre_page_ebook),
//         format_ebook: updateEbookDto.format_ebook,
//         taille_ebook: updateEbookDto.taille_ebook || null,
//         miniature_ebook: miniatureUrl,
//         ebook_file: ebookFileUrl,
//         type_ebook: updateEbookDto.type_ebook,
//         prix_ebook: updateEbookDto.type_ebook === 'payant' ? updateEbookDto.prix_ebook || 0 : 0,
//         niveau_ebook: updateEbookDto.niveau_ebook,
//       };

//       console.log('Updating ebook data:', updateData);

//       const { data: updatedEbook, error: updateError } = await client
//         .from('ebook')
//         .update(updateData)
//         .eq('id_ebook', ebookId)
//         .eq('id_formateur', parseInt(updateEbookDto.id_formateur))
//         .select()
//         .single();

//       if (updateError) {
//         console.error('Database update error:', updateError);
//         throw new BadRequestException(`Erreur lors de la mise à jour de l'e-book: ${updateError.message}`);
//       }

//       console.log('Ebook updated successfully:', updatedEbook);
//       return updatedEbook;
//     } catch (error: any) {
//       console.error('Service update error:', error);
//       throw new BadRequestException(`Erreur lors de la mise à jour de l'e-book: ${error.message}`);
//     }
//   }

//   async getEbooks(formateurId?: number) {
//     const client = this.supabaseService.getClient();

//     try {
//       let query = client
//         .from('ebook')
//         .select(`
//           id_ebook,
//           id_formateur,
//           id_specialite,
//           titre_ebook,
//           description_ebook,
//           langue_ebook,
//           date_publication_ebook,
//           nombre_page_ebook,
//           format_ebook,
//           taille_ebook,
//           miniature_ebook,
//           ebook_file,
//           type_ebook,
//           prix_ebook,
//           niveau_ebook,
//           specialite (
//             intitule_specialite
//           )
//         `);

//       if (formateurId) {
//         query = query.eq('id_formateur', formateurId);
//       }

//       const { data: ebooks, error } = await query;

//       if (error) {
//         throw new BadRequestException(`Erreur lors de la récupération des e-books: ${error.message}`);
//       }

//       return ebooks.map((ebook) => ({
//         id: ebook.id_ebook,
//         title: ebook.titre_ebook,
//         description: ebook.description_ebook,
//         category: ebook.specialite,
//         pages: ebook.nombre_page_ebook,
//         downloads: 0,
//         status: ebook.date_publication_ebook ? 'published' : 'draft',
//         publishedDate: ebook.date_publication_ebook
//           ? new Date(ebook.date_publication_ebook).toLocaleDateString('fr-FR', {
//               day: '2-digit',
//               month: 'short',
//               year: 'numeric',
//             })
//           : null,
//         coverImage: ebook.miniature_ebook || 'https://via.placeholder.com/200x280?text=No+Image',
//         ebook_file: ebook.ebook_file || '',
//         type_ebook: ebook.type_ebook,
//         prix_ebook: ebook.prix_ebook,
//         niveau_ebook: ebook.niveau_ebook,
//       }));
//     } catch (error: any) {
//       throw new BadRequestException(`Erreur lors de la récupération des e-books: ${error.message}`);
//     }
//   }

//   async getEbookByIdAndUser(ebookId: number, userId: number) {
//     const client = this.supabaseService.getClient();

//     const { data, error } = await client
//       .from('ebook')
//       .select(`
//         id_ebook,
//         id_formateur,
//         id_specialite,
//         titre_ebook,
//         description_ebook,
//         langue_ebook,
//         date_publication_ebook,
//         nombre_page_ebook,
//         format_ebook,
//         taille_ebook,
//         miniature_ebook,
//         ebook_file,
//         type_ebook,
//         prix_ebook,
//         niveau_ebook
//       `)
//       .eq('id_ebook', ebookId)
//       .eq('id_formateur', userId)
//       .single();

//     if (error || !data) {
//       return null;
//     }

//     return data;
//   }

//   async deleteEbook(ebookId: number, userId: number) {
//     const client = this.supabaseService.getClient();

//     try {
//       const { data: existingEbook, error: fetchError } = await client
//         .from('ebook')
//         .select('miniature_ebook, ebook_file')
//         .eq('id_ebook', ebookId)
//         .eq('id_formateur', userId)
//         .single();

//       if (fetchError || !existingEbook) {
//         console.error('Ebook fetch error:', fetchError);
//         throw new BadRequestException('E-book non trouvé ou accès non autorisé');
//       }

//       if (existingEbook.miniature_ebook) {
//         const fileName = existingEbook.miniature_ebook.split('/').pop();
//         if (fileName) {
//           await client.storage.from('ebooks-thumbnails').remove([fileName]);
//         }
//       }

//       if (existingEbook.ebook_file) {
//         const fileName = existingEbook.ebook_file.split('/').pop();
//         if (fileName) {
//           await client.storage.from('ebooks-files').remove([fileName]);
//         }
//       }

//       const { error: deleteError } = await client
//         .from('ebook')
//         .delete()
//         .eq('id_ebook', ebookId)
//         .eq('id_formateur', userId);

//       if (deleteError) {
//         console.error('Database delete error:', deleteError);
//         throw new BadRequestException(`Erreur lors de la suppression de l'e-book: ${deleteError.message}`);
//       }

//       console.log('Ebook deleted successfully:', ebookId);
//       return { success: true };
//     } catch (error: any) {
//       console.error('Service delete error:', error);
//       throw new BadRequestException(`Erreur lors de la suppression de l'e-book: ${error.message}`);
//     }
//   }
// }





import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';
import { CreateEbookDto } from './dto/create-ebook.dto';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class EbookService {
  constructor(
    private readonly supabaseService: SupabaseService,
    private readonly jwtService: JwtService
  ) {}

  async createEbook(
    createEbookDto: CreateEbookDto,
    miniatureFile?: Express.Multer.File,
    ebookFile?: Express.Multer.File
  ) {
    const client = this.supabaseService.getClient();

    try {
      console.log('Service - miniatureFile:', miniatureFile?.originalname);
      console.log('Service - ebookFile:', ebookFile?.originalname);

      // Validate required fields
      const requiredFields = [
        'id_formateur',
        'id_specialite',
        'titre_ebook',
        'description_ebook',
        'langue_ebook',
        'nombre_page_ebook',
        'format_ebook',
        'type_ebook',
        'niveau_ebook',
      ];
      for (const field of requiredFields) {
        if (!createEbookDto[field]) {
          throw new BadRequestException(`Le champ ${field} est requis`);
        }
      }

      // Validate id_formateur exists
      const { data: formateur, error: formateurError } = await client
        .from('formateur')
        .select('id_formateur')
        .eq('id_formateur', parseInt(createEbookDto.id_formateur))
        .single();

      if (formateurError || !formateur) {
        console.error('Formateur error:', formateurError);
        throw new BadRequestException('Formateur non trouvé');
      }

      // Validate id_specialite exists
      const { data: specialite, error: specialiteError } = await client
        .from('specialite')
        .select('id_specialite')
        .eq('id_specialite', parseInt(createEbookDto.id_specialite))
        .single();

      if (specialiteError || !specialite) {
        console.error('Specialite error:', specialiteError);
        throw new BadRequestException('Spécialité non trouvée');
      }

      // Handle thumbnail upload
      let miniatureUrl = '';
      if (miniatureFile) {
        console.log('Uploading thumbnail...');
        const fileExtension = miniatureFile.originalname.split('.').pop();
        const fileName = `ebook-thumbnail-${Date.now()}.${fileExtension}`;

        const { error: uploadError } = await client.storage
          .from('ebooks-thumbnails')
          .upload(fileName, miniatureFile.buffer, {
            contentType: miniatureFile.mimetype,
            upsert: true,
          });

        if (uploadError) {
          console.error('Thumbnail upload error:', uploadError);
          throw new BadRequestException(`Erreur lors de l'upload de la miniature: ${uploadError.message}`);
        }

        const { data: publicUrlData } = client.storage
          .from('ebooks-thumbnails')
          .getPublicUrl(fileName);

        miniatureUrl = publicUrlData.publicUrl;
        console.log('Thumbnail uploaded:', miniatureUrl);
      }

      // Handle eBook file upload
      let ebookFileUrl = '';
      if (ebookFile) {
        console.log('Uploading ebook file...');
        const fileExtension = ebookFile.originalname.split('.').pop();
        const fileName = `ebook-file-${Date.now()}.${fileExtension}`;

        const { error: uploadError } = await client.storage
          .from('ebooks-files')
          .upload(fileName, ebookFile.buffer, {
            contentType: ebookFile.mimetype,
            upsert: true,
          });

        if (uploadError) {
          console.error('Ebook file upload error:', uploadError);
          throw new BadRequestException(`Erreur lors de l'upload du fichier e-book: ${uploadError.message}`);
        }

        const { data: publicUrlData } = client.storage
          .from('ebooks-files')
          .getPublicUrl(fileName);

        ebookFileUrl = publicUrlData.publicUrl;
        console.log('Ebook file uploaded:', ebookFileUrl);
      }

      // Insert eBook into database
      const ebookData = {
        id_formateur: parseInt(createEbookDto.id_formateur),
        id_specialite: parseInt(createEbookDto.id_specialite),
        titre_ebook: createEbookDto.titre_ebook,
        description_ebook: createEbookDto.description_ebook,
        langue_ebook: createEbookDto.langue_ebook,
        date_publication_ebook: createEbookDto.date_publication_ebook || null,
        nombre_page_ebook: parseInt(createEbookDto.nombre_page_ebook),
        format_ebook: createEbookDto.format_ebook,
        taille_ebook: createEbookDto.taille_ebook || null,
        miniature_ebook: miniatureUrl,
        ebook_file: ebookFileUrl,
        type_ebook: createEbookDto.type_ebook,
        prix_ebook: createEbookDto.type_ebook === 'payant' ? createEbookDto.prix_ebook || 0 : 0,
        niveau_ebook: createEbookDto.niveau_ebook,
      };

      console.log('Inserting ebook data:', ebookData);

      const { data: ebook, error: ebookError } = await client
        .from('ebook')
        .insert([ebookData])
        .select()
        .single();

      if (ebookError) {
        console.error('Database insert error:', ebookError);
        throw new BadRequestException(`Erreur lors de l'enregistrement de l'e-book: ${ebookError.message}`);
      }

      console.log('Ebook created successfully:', ebook);
      return ebook;
    } catch (error: any) {
      console.error('Service error:', error);
      throw new BadRequestException(`Erreur lors de la création de l'e-book: ${error.message}`);
    }
  }

  async updateEbook(
    ebookId: number,
    updateEbookDto: CreateEbookDto,
    miniatureFile?: Express.Multer.File,
    ebookFile?: Express.Multer.File
  ) {
    const client = this.supabaseService.getClient();

    try {
      console.log('Service - Updating ebook ID:', ebookId);
      console.log('Service - miniatureFile:', miniatureFile?.originalname);
      console.log('Service - ebookFile:', ebookFile?.originalname);

      // Validate required fields
      const requiredFields = [
        'id_formateur',
        'id_specialite',
        'titre_ebook',
        'description_ebook',
        'langue_ebook',
        'nombre_page_ebook',
        'format_ebook',
        'type_ebook',
        'niveau_ebook',
      ];
      for (const field of requiredFields) {
        if (!updateEbookDto[field]) {
          throw new BadRequestException(`Le champ ${field} est requis`);
        }
      }

      // Check if ebook exists and belongs to the formateur
      const { data: existingEbook, error: fetchError } = await client
        .from('ebook')
        .select('*')
        .eq('id_ebook', ebookId)
        .eq('id_formateur', parseInt(updateEbookDto.id_formateur))
        .single();

      if (fetchError || !existingEbook) {
        console.error('Ebook fetch error:', fetchError);
        throw new BadRequestException('E-book non trouvé ou accès non autorisé');
      }

      // Validate id_specialite exists
      const { data: specialite, error: specialiteError } = await client
        .from('specialite')
        .select('id_specialite')
        .eq('id_specialite', parseInt(updateEbookDto.id_specialite))
        .single();

      if (specialiteError || !specialite) {
        console.error('Specialite error:', specialiteError);
        throw new BadRequestException('Spécialité non trouvée');
      }

      // Handle thumbnail upload (only if new file provided)
      let miniatureUrl = existingEbook.miniature_ebook;
      if (miniatureFile) {
        console.log('Uploading new thumbnail...');
        const fileExtension = miniatureFile.originalname.split('.').pop();
        const fileName = `ebook-thumbnail-${Date.now()}.${fileExtension}`;

        const { error: uploadError } = await client.storage
          .from('ebooks-thumbnails')
          .upload(fileName, miniatureFile.buffer, {
            contentType: miniatureFile.mimetype,
            upsert: true,
          });

        if (uploadError) {
          console.error('Thumbnail upload error:', uploadError);
          throw new BadRequestException(`Erreur lors de l'upload de la miniature: ${uploadError.message}`);
        }

        const { data: publicUrlData } = client.storage
          .from('ebooks-thumbnails')
          .getPublicUrl(fileName);

        miniatureUrl = publicUrlData.publicUrl;
        console.log('New thumbnail uploaded:', miniatureUrl);

        // Delete old thumbnail
        if (existingEbook.miniature_ebook) {
          const oldFileName = existingEbook.miniature_ebook.split('/').pop();
          if (oldFileName) {
            await client.storage.from('ebooks-thumbnails').remove([oldFileName]);
          }
        }
      }

      // Handle eBook file upload (only if new file provided)
      let ebookFileUrl = existingEbook.ebook_file;
      if (ebookFile) {
        console.log('Uploading new ebook file...');
        const fileExtension = ebookFile.originalname.split('.').pop();
        const fileName = `ebook-file-${Date.now()}.${fileExtension}`;

        const { error: uploadError } = await client.storage
          .from('ebooks-files')
          .upload(fileName, ebookFile.buffer, {
            contentType: ebookFile.mimetype,
            upsert: true,
          });

        if (uploadError) {
          console.error('Ebook file upload error:', uploadError);
          throw new BadRequestException(`Erreur lors de l'upload du fichier e-book: ${uploadError.message}`);
        }

        const { data: publicUrlData } = client.storage
          .from('ebooks-files')
          .getPublicUrl(fileName);

        ebookFileUrl = publicUrlData.publicUrl;
        console.log('New ebook file uploaded:', ebookFileUrl);

        // Delete old file
        if (existingEbook.ebook_file) {
          const oldFileName = existingEbook.ebook_file.split('/').pop();
          if (oldFileName) {
            await client.storage.from('ebooks-files').remove([oldFileName]);
          }
        }
      }

      // Update eBook in database
      const updateData = {
        id_specialite: parseInt(updateEbookDto.id_specialite),
        titre_ebook: updateEbookDto.titre_ebook,
        description_ebook: updateEbookDto.description_ebook,
        langue_ebook: updateEbookDto.langue_ebook,
        date_publication_ebook: updateEbookDto.date_publication_ebook || null,
        nombre_page_ebook: parseInt(updateEbookDto.nombre_page_ebook),
        format_ebook: updateEbookDto.format_ebook,
        taille_ebook: updateEbookDto.taille_ebook || null,
        miniature_ebook: miniatureUrl,
        ebook_file: ebookFileUrl,
        type_ebook: updateEbookDto.type_ebook,
        prix_ebook: updateEbookDto.type_ebook === 'payant' ? updateEbookDto.prix_ebook || 0 : 0,
        niveau_ebook: updateEbookDto.niveau_ebook,
      };

      console.log('Updating ebook data:', updateData);

      const { data: updatedEbook, error: updateError } = await client
        .from('ebook')
        .update(updateData)
        .eq('id_ebook', ebookId)
        .eq('id_formateur', parseInt(updateEbookDto.id_formateur))
        .select()
        .single();

      if (updateError) {
        console.error('Database update error:', updateError);
        throw new BadRequestException(`Erreur lors de la mise à jour de l'e-book: ${updateError.message}`);
      }

      console.log('Ebook updated successfully:', updatedEbook);
      return updatedEbook;
    } catch (error: any) {
      console.error('Service update error:', error);
      throw new BadRequestException(`Erreur lors de la mise à jour de l'e-book: ${error.message}`);
    }
  }

  async getEbooks(formateurId?: number) {
    const client = this.supabaseService.getClient();

    try {
      let query = client
        .from('ebook')
        .select(`
          id_ebook,
          id_formateur,
          id_specialite,
          titre_ebook,
          description_ebook,
          langue_ebook,
          date_publication_ebook,
          nombre_page_ebook,
          format_ebook,
          taille_ebook,
          miniature_ebook,
          ebook_file,
          type_ebook,
          prix_ebook,
          niveau_ebook,
          specialite (
            intitule_specialite
          )
        `);

      if (formateurId) {
        query = query.eq('id_formateur', formateurId);
      }

      const { data: ebooks, error } = await query;

      if (error) {
        throw new BadRequestException(`Erreur lors de la récupération des e-books: ${error.message}`);
      }

      return ebooks.map((ebook) => ({
        id: ebook.id_ebook,
        title: ebook.titre_ebook,
        description: ebook.description_ebook,
        category: ebook.specialite,
        pages: ebook.nombre_page_ebook,
        downloads: 0,
        status: ebook.date_publication_ebook ? 'published' : 'draft',
        publishedDate: ebook.date_publication_ebook
          ? new Date(ebook.date_publication_ebook).toLocaleDateString('fr-FR', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })
          : null,
        coverImage: ebook.miniature_ebook || 'https://via.placeholder.com/200x280?text=No+Image',
        ebook_file: ebook.ebook_file || '',
        type_ebook: ebook.type_ebook,
        prix_ebook: ebook.prix_ebook,
        niveau_ebook: ebook.niveau_ebook,
      }));
    } catch (error: any) {
      throw new BadRequestException(`Erreur lors de la récupération des e-books: ${error.message}`);
    }
  }

  async getEbookByIdAndUser(ebookId: number, userId: number) {
    const client = this.supabaseService.getClient();

    const { data, error } = await client
      .from('ebook')
      .select(`
        id_ebook,
        id_formateur,
        id_specialite,
        titre_ebook,
        description_ebook,
        langue_ebook,
        date_publication_ebook,
        nombre_page_ebook,
        format_ebook,
        taille_ebook,
        miniature_ebook,
        ebook_file,
        type_ebook,
        prix_ebook,
        niveau_ebook
      `)
      .eq('id_ebook', ebookId)
      .eq('id_formateur', userId)
      .single();

    if (error || !data) {
      return null;
    }

    return data;
  }

  async deleteEbook(ebookId: number, userId: number) {
    const client = this.supabaseService.getClient();

    try {
      const { data: existingEbook, error: fetchError } = await client
        .from('ebook')
        .select('miniature_ebook, ebook_file')
        .eq('id_ebook', ebookId)
        .eq('id_formateur', userId)
        .single();

      if (fetchError || !existingEbook) {
        console.error('Ebook fetch error:', fetchError);
        throw new BadRequestException('E-book non trouvé ou accès non autorisé');
      }

      if (existingEbook.miniature_ebook) {
        const fileName = existingEbook.miniature_ebook.split('/').pop();
        if (fileName) {
          await client.storage.from('ebooks-thumbnails').remove([fileName]);
        }
      }

      if (existingEbook.ebook_file) {
        const fileName = existingEbook.ebook_file.split('/').pop();
        if (fileName) {
          await client.storage.from('ebooks-files').remove([fileName]);
        }
      }

      const { error: deleteError } = await client
        .from('ebook')
        .delete()
        .eq('id_ebook', ebookId)
        .eq('id_formateur', userId);

      if (deleteError) {
        console.error('Database delete error:', deleteError);
        throw new BadRequestException(`Erreur lors de la suppression de l'e-book: ${deleteError.message}`);
      }

      console.log('Ebook deleted successfully:', ebookId);
      return { success: true };
    } catch (error: any) {
      console.error('Service delete error:', error);
      throw new BadRequestException(`Erreur lors de la suppression de l'e-book: ${error.message}`);
    }
  }

  // NOUVELLE MÉTHODE: Téléchargement sécurisé d'ebook gratuit
  async downloadFreeEbook(ebookId: number, studentId: number, token: string) {
    const client = this.supabaseService.getClient();

    try {
      // 1. Vérifier le token JWT
      let decodedToken;
      try {
        decodedToken = this.jwtService.verify(token);
       
      } catch (error) {
        throw new UnauthorizedException('Token invalide ou expiré');
      }

      // 2. Vérifier que c'est bien un étudiant
      if (decodedToken.role !== 'apprenant') {
        throw new UnauthorizedException('Seuls les étudiants peuvent télécharger des ebooks');
      }

      // 3. Vérifier que l'ID correspond
      
      if (decodedToken.sub !== studentId) {
        throw new UnauthorizedException('ID utilisateur non valide');
      }

      // 4. Vérifier que l'étudiant existe dans la table etudiant
      const { data: student, error: studentError } = await client
        .from('student')
        .select('id_student, id_compte')
        .eq('id_compte', studentId)
        .single();

      if (studentError || !student) {
        throw new BadRequestException('Étudiant non trouvé');
      }

      // 5. Récupérer l'ebook et vérifier qu'il est gratuit
      const { data: ebook, error: ebookError } = await client
        .from('ebook')
        .select('*')
        .eq('id_ebook', ebookId)
        .single();

      if (ebookError || !ebook) {
        throw new BadRequestException('E-book non trouvé');
      }

      if (ebook.type_ebook?.toLowerCase() !== 'gratuit') {
        throw new BadRequestException('Cet e-book n\'est pas gratuit');
      }

      // 6. Vérifier si l'étudiant a déjà téléchargé cet ebook
      const { data: existingDownload } = await client
        .from('student_ebook')
        .select('*')
        .eq('id_student', student.id_student)
        .eq('id_ebook', ebookId)
        .single();

      // 7. Enregistrer le téléchargement s'il n'existe pas déjà
      if (!existingDownload) {
        const { error: insertError } = await client
          .from('student_ebook')
          .insert([{
            id_student: student.id_student,
            id_ebook: ebookId
          }]);

        if (insertError) {
          console.error('Erreur insertion student_ebook:', insertError);
          // On continue même si l'insertion échoue (pour permettre le téléchargement)
        }
      }

      // 8. Retourner les informations de l'ebook avec l'URL de téléchargement
      return {
        id_ebook: ebook.id_ebook,
        titre_ebook: ebook.titre_ebook,
        ebook_file: ebook.ebook_file,
        format_ebook: ebook.format_ebook,
        already_downloaded: !!existingDownload
      };

    } catch (error: any) {
      console.error('Service downloadFreeEbook error:', error);
      if (error instanceof UnauthorizedException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Erreur lors du téléchargement: ${error.message}`);
    }
  }
}