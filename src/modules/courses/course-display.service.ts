import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';


@Injectable()
export class CourseDisplayService {
  constructor(
    private readonly supabaseService: SupabaseService,
  ) {}

  /**
   * Récupère les détails d'un cours avec gestion intelligente des permissions
   * @param idCours - ID du cours
   * @param idCompte - ID du compte utilisateur (optionnel)
   * @returns Détails du cours avec flags d'accès
   */
  async getCourseForDisplay(idCours: number, idCompte?: number) {
    const supabase = this.supabaseService.getClient();

    try {
      // 1️⃣ RÉCUPÉRER LE COURS AVEC SA SPÉCIALITÉ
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

      // 2️⃣ INITIALISER LES FLAGS D'ACCÈS (par défaut: accès limité)
      let isEnrolled = false;
      let canAccessContent = false;
      let enrollmentData = null;
      let userType: 'guest' | 'student_not_enrolled' | 'student_enrolled' = 'guest';

      // 3️⃣ SI UTILISATEUR CONNECTÉ → Vérifier son statut
      if (idCompte) {
        // Vérifier si c'est un étudiant
        const { data: student, error: studentError } = await supabase
          .from('student')
          .select('id_student, id_compte')
          .eq('id_compte', idCompte)
          .single();

        if (!studentError && student) {
          userType = 'student_not_enrolled';

          // Vérifier l'inscription au cours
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
            userType = 'student_enrolled';
          }
        }
      }

      // 4️⃣ LOGIQUE D'AFFICHAGE SELON LE TYPE DE COURS
      const isFree = cours.type_cours?.toLowerCase() === 'gratuit';
      
      // Déterminer ce qui doit être visible
      const displayRules = {
        // Infos de base (TOUJOURS visibles)
        showBasicInfo: true,
        
        // Prix (visible sauf si inscrit à un cours gratuit)
        showPrice: !isFree || !isEnrolled,
        
        // Bouton d'action
        showEnrollButton: !isEnrolled && isFree && userType !== 'guest',
        showLoginButton: userType === 'guest',
        showPaymentButton: !isEnrolled && !isFree,
        showAccessButton: isEnrolled,
        
        // Contenu du cours
        showLessons: canAccessContent,
        showDocuments: canAccessContent,
        showFullDescription: canAccessContent || !isFree,
        
        // Messages d'étato
        message: this.getStatusMessage(userType, isFree, isEnrolled),
      };

      // 5️⃣ RETOURNER LES DONNÉES AVEC LES RÈGLES D'AFFICHAGE
      return {
        // Données du cours
        ...cours,
        specialite: cours.specialite?.intitule_specialite || 'Non spécifié',
        
        // Flags d'état
        isEnrolled,
        canAccessContent,
        isFree,
        userType,
        
        // Données d'inscription
        enrollmentData,
        
        // Règles d'affichage
        display: displayRules,
      };

    } catch (error: any) {
      console.error('❌ getCourseForDisplay error:', error);
      if (error.status) throw error;
      throw new BadRequestException(error.message || 'Erreur lors de la récupération du cours');
    }
  }

  /**
   * Récupère les leçons d'un cours (SEULEMENT si accès autorisé)
   */
 /**
 * Récupère les leçons d'un cours (SEULEMENT si accès autorisé)
 */
async getCourseLessons(idCours: number, idCompte?: number) {
  const supabase = this.supabaseService.getClient();

  // Vérifier d'abord l'accès
  const courseData = await this.getCourseForDisplay(idCours, idCompte);
  
  if (!courseData.canAccessContent) {
    return {
      lessons: [],
      message: 'Inscrivez-vous au cours pour accéder aux leçons',
      locked: true,
    };
  }

  // ✅ CHANGER ICI : video → lecon
  const { data: lessons, error } = await supabase
    .from('lecon')  // ✅ Changé de 'lesson' à 'lecon'
    .select('*')
    .eq('id_cours', idCours)
    .order('id_video', { ascending: true });

  if (error) {
    throw new BadRequestException(error.message);
  }

  return {
    lessons: lessons || [],
    locked: false,
  };
}

  /**
   * Récupère les documents d'un cours (SEULEMENT si accès autorisé)
   */
  async getCourseDocuments(idCours: number, idCompte?: number) {
    const supabase = this.supabaseService.getClient();

    // Vérifier d'abord l'accès
    const courseData = await this.getCourseForDisplay(idCours, idCompte);
    
    if (!courseData.canAccessContent) {
      return {
        documents: [],
        message: 'Inscrivez-vous au cours pour accéder aux documents',
        locked: true,
      };
    }

    // Récupérer les documents
    const { data: documents, error } = await supabase
      .from('document')
      .select('*')
      .eq('id_cours', idCours)
      .order('id_doc', { ascending: false });

    if (error) {
      throw new BadRequestException(error.message);
    }

    return {
      documents: documents || [],
      locked: false,
    };
  }

  /**
   * Génère un message de statut selon le contexte
   */
  private getStatusMessage(
    userType: 'guest' | 'student_not_enrolled' | 'student_enrolled',
    isFree: boolean,
    isEnrolled: boolean,
  ): string {
    if (isEnrolled) {
      return 'Vous êtes inscrit à ce cours';
    }

    if (userType === 'guest') {
      return isFree 
        ? 'Connectez-vous pour vous inscrire gratuitement'
        : 'Connectez-vous pour acheter ce cours';
    }

    if (userType === 'student_not_enrolled') {
      return isFree
        ? 'Inscrivez-vous gratuitement pour accéder au contenu'
        : 'Achetez ce cours pour accéder au contenu';
    }

    return '';
  }
}