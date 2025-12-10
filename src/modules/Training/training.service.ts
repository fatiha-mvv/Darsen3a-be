import { Injectable, BadRequestException } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';

@Injectable()
export class TrainingService {
  constructor(private readonly supabaseService: SupabaseService) {}

  // Récupérer tous les ateliers avec formateur, spécialité et nombre d'étudiants
  async getAllAteliers() {
    const client = this.supabaseService.getClient();

    try {
      console.log('🔍 Début de la récupération des ateliers...');
      
      const { data: ateliers, error } = await client
        .from('atelier')
        .select(`
          id_atelier,
          titre_atelier,
          niveau_atelier,
          prix_atelier,
          image_url,
          id_formateur,
          id_specialite,
          formateur:formateur!inner (
            nom_formateur,
            prenom_formateur
          ),
          specialite!inner (
            intitule_specialite
          ),
          student_atelier (
            id_student
          )
        `);

 

      if (error) {
       
        throw new BadRequestException(`Erreur lors de la récupération des ateliers: ${error.message}`);
      }

      if (!ateliers || ateliers.length === 0) {
   
        return [];
      }

      // Transformer les données pour le frontend
      const result = ateliers.map(atelier => {
   
        
        return {
          id: atelier.id_atelier,
          titre: atelier.titre_atelier,
          niveau: atelier.niveau_atelier,
          prix: atelier.prix_atelier,
          imageUrl: atelier.image_url,
          
          // Données du formateur (relation Many-to-One, donc objet unique)
          formateurId: atelier.id_formateur,
          formateurNom: atelier.formateur?.[0]?.nom_formateur,
          formateurPrenom: atelier.formateur?.[0]?.prenom_formateur,
          
          // Données de la spécialité (relation Many-to-One, donc objet unique)
          specialiteId: atelier.id_specialite,
          specialiteNom: atelier.specialite?.[0]?.intitule_specialite,

          // Nombre d'étudiants (relation Many-to-Many, donc tableau)
          nombreEtudiants: atelier.student_atelier?.length || 0,
        };
      });

   
      return result;
      
    } catch (error: any) {
      
      throw new BadRequestException(`Erreur lors de la récupération des ateliers: ${error.message}`);
    }
  }




  // Récupérer tous les cours avec formateur, spécialité et nombre d'étudiants
  async getAllCours() {
    const client = this.supabaseService.getClient();

    try {
      console.log('🔍 Début de la récupération des cours...');
      
      const { data: cours, error } = await client
        .from('cours')
        .select(`
          id_cours,
          titre_cours,
          niveau_cours,
          prix_cours,
          type_cours,
          id_formateur,
          id_specialite,
          miniature_cours,
          formateur!inner (
            nom_formateur,
            prenom_formateur
          ),
          specialite!inner (
            intitule_specialite
          ),
          student_cours (
            id_student
          )
        `);

      console.log('📊 Error:', error);
      console.log('📊 Data:', JSON.stringify(cours, null, 2));
      console.log('📊 Nombre de cours:', cours?.length);

      if (error) {
        console.error('❌ Erreur Supabase:', error);
        throw new BadRequestException(`Erreur lors de la récupération des cours: ${error.message}`);
      }

      if (!cours || cours.length === 0) {
        console.log('⚠️ Aucun cours trouvé');
        return [];
      }

      // Transformer les données pour le frontend
      const result = cours.map(c => {
        console.log('🔄 Transformation cours:', c.id_cours);
        console.log('   - Formateur:', c.formateur);
        console.log('   - Specialite:', c.specialite);
        console.log('   - Students:', c.student_cours);
        
        return {
          id: c.id_cours,
          titre: c.titre_cours,
          niveau: c.niveau_cours,
          prix: c.prix_cours,
          typeCours: c.type_cours,
          imageUrl: c.miniature_cours,

          
          // Données du formateur (relation Many-to-One, donc objet unique)
          formateurId: c.id_formateur,
          formateurNom: c.formateur?.[0]?.nom_formateur,
          formateurPrenom: c.formateur?.[0]?.prenom_formateur,
          
          // Données de la spécialité (relation Many-to-One, donc objet unique)
          specialiteId: c.id_specialite,
          specialiteNom: c.specialite?.[0]?.intitule_specialite,

          // Nombre d'étudiants (relation Many-to-Many, donc tableau)
          nombreEtudiants: c.student_cours?.length || 0,
        };
      });

      console.log('✅ Cours transformés avec succès:', result.length);
      return result;
      
    } catch (error: any) {
      console.error('💥 Erreur dans getAllCours:', error);
      throw new BadRequestException(`Erreur lors de la récupération des cours: ${error.message}`);
    }
  }



    async getAllEbooks() {
    const client = this.supabaseService.getClient();

    try {
      console.log('🔍 Début de la récupération des ebooks...');
      
      const { data: ebooks, error } = await client
        .from('ebook')
        .select(`
          id_ebook,
          titre_ebook,
          langue_ebook,
          nombre_page_ebook,
          format_ebook,
          taille_ebook,
          id_formateur,
          miniature_ebook,
          id_specialite,
          formateur!inner (
            nom_formateur,
            prenom_formateur
          ),
          specialite!inner (
            intitule_specialite
          )
        `);

      console.log('📊 Error:', error);
      console.log('📊 Data:', JSON.stringify(ebooks, null, 2));
      console.log('📊 Nombre d\'ebooks:', ebooks?.length);

      if (error) {
        console.error('❌ Erreur Supabase:', error);
        throw new BadRequestException(`Erreur lors de la récupération des ebooks: ${error.message}`);
      }

      if (!ebooks || ebooks.length === 0) {
        console.log('⚠️ Aucun ebook trouvé');
        return [];
      }

      // Transformer les données pour le frontend
      const result = ebooks.map(ebook => {
        console.log('🔄 Transformation ebook:', ebook.id_ebook);
        console.log('   - Formateur:', ebook.formateur);
        console.log('   - Specialite:', ebook.specialite);
        
        return {
          id: ebook.id_ebook,
          titre: ebook.titre_ebook,
          langue: ebook.langue_ebook,
          nombrePages: ebook.nombre_page_ebook,
          format: ebook.format_ebook,
          taille: ebook.taille_ebook,
          imageUrl: ebook.miniature_ebook,
          
          // Données du formateur (relation Many-to-One, donc objet unique)
          formateurId: ebook.id_formateur,
          formateurNom: ebook.formateur?.[0]?.nom_formateur,
          formateurPrenom: ebook.formateur?.[0]?.prenom_formateur,
          
          // Données de la spécialité (relation Many-to-One, donc objet unique)
          specialiteId: ebook.id_specialite,
          specialiteNom: ebook.specialite?.[0]?.intitule_specialite,
        };
      });

      console.log('✅ Ebooks transformés avec succès:', result.length);
      return result;
      
    } catch (error: any) {
      console.error('💥 Erreur dans getAllEbooks:', error);
      throw new BadRequestException(`Erreur lors de la récupération des ebooks: ${error.message}`);
    }
  }



  
}