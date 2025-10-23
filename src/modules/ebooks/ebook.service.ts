import { Injectable, BadRequestException } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';
import { CreateEbookDto } from './dto/create-ebook.dto';

@Injectable()
export class EbookService {
  constructor(private readonly supabaseService: SupabaseService) {}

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

      const { data: uploadData, error: uploadError } = await client.storage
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

      const { data: uploadData, error: uploadError } = await client.storage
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
        ebook_file: ebook.ebook_file || '', // Ajout du lien du fichier
      }));
    } catch (error: any) {
      throw new BadRequestException(`Erreur lors de la récupération des e-books: ${error.message}`);
    }
  }
}



