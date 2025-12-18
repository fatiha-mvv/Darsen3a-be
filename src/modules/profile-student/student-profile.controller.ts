import { Controller, Get, Put, Body, HttpException, HttpStatus, Logger, Req, UseGuards } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import type { Request } from 'express';

interface StudentProfileData {
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  ville: string;
  specialiteInteret: string;
  dispoSuiviFormations: string;
  avatarUrl: string;
}

interface EnrolledCourse {
  id_cours: number;
  titre_cours: string;
  description_cours: string;
  miniature_cours: string;
  prix_cours: number;
  niveau_cours: string;
  type_cours: string;
  date_inscription_cours: string;
  statut_cours: string;
}

interface EnrolledWorkshop {
  id_atelier: number;
  titre_atelier: string;
  description_atelier: string;
  image_url: string;
  date_debut_atelier: string;
  heure_debut_atelier: string;
  prix_atelier: number;
  niveau_atelier: string;
  adresse_atelier: string;
  date_student_atelier: string;
}

interface PurchasedEbook {
  id_ebook: number;
  titre_ebook: string;
  description_ebook: string;
  miniature_ebook: string;
  nombre_page_ebook: number;
  prix_ebook: number;
  niveau_ebook: string;
  type_ebook: string;
}

interface RequestWithUser extends Request {
  user: {
    id: number;
    role: string;
  };
}

@Controller('api/student-profile')
@UseGuards(JwtAuthGuard)
export class StudentProfileController {
  private readonly logger = new Logger(StudentProfileController.name);

  constructor(private readonly supabaseService: SupabaseService) {}

  private getUserIdFromToken(req: Request): number {
    const user = (req as any).user;
    
    console.log('🔍 req.user:', user);
    
    if (!user) {
      throw new HttpException('Utilisateur non authentifié', HttpStatus.UNAUTHORIZED);
    }
    
    const userId = user.id || user.sub || user.id_compte || user.userId;
    
    console.log('🔍 userId extrait:', userId);
    
    if (!userId) {
      throw new HttpException('ID utilisateur non trouvé dans le token', HttpStatus.UNAUTHORIZED);
    }
    
    return Number(userId);
  }

  @Get()
  async getProfile(@Req() req: Request): Promise<StudentProfileData> {
    const client = this.supabaseService.getClient();
    const userId = this.getUserIdFromToken(req);

    console.log('🔍 [GET PROFILE] Starting profile fetch for userId:', userId);

    // Récupération des données de l'étudiant
    const { data: studentData, error: studentError } = await client
      .from('student')
      .select(`
        id_student,
        id_compte,
        nom_apprenant,
        prenom_apprenant,
        ville_apprenant,
        dispo_suivi_formations,
        specialite_interet
      `)
      .eq('id_compte', userId)
      .maybeSingle();

    console.log('📊 [STUDENT DATA]:', studentData);
    console.log('❌ [STUDENT ERROR]:', studentError);

    if (studentError) {
      console.error('❌ [ERROR] Student query failed:', studentError);
      throw new HttpException(`Erreur lors de la récupération du profil étudiant: ${studentError.message}`, HttpStatus.INTERNAL_SERVER_ERROR);
    }

    if (!studentData) {
      console.error('❌ [ERROR] No student found for userId:', userId);
      throw new HttpException('Profil étudiant non trouvé', HttpStatus.NOT_FOUND);
    }

    console.log('✅ [SUCCESS] Student data retrieved:', studentData);

    // Email, username et avatar
    const { data: compteData, error: compteError } = await client
      .from('compte')
      .select('email, username, avatar_url')
      .eq('id_compte', userId)
      .maybeSingle();

    console.log('📊 [COMPTE DATA]:', compteData);
    console.log('❌ [COMPTE ERROR]:', compteError);

    if (compteError) {
      console.error('❌ [ERROR] Compte query failed:', compteError);
      throw new HttpException(`Erreur lors de la récupération des données du compte: ${compteError.message}`, HttpStatus.INTERNAL_SERVER_ERROR);
    }

    const result = {
      email: compteData?.email || '',
      username: compteData?.username || '',
      firstName: studentData.prenom_apprenant || '',
      lastName: studentData.nom_apprenant || '',
      ville: studentData.ville_apprenant || '',
      specialiteInteret: studentData.specialite_interet || '',
      dispoSuiviFormations: studentData.dispo_suivi_formations || '',
      avatarUrl: compteData?.avatar_url || '',
    };

    console.log('✅ [FINAL RESULT]:', result);

    return result;
  }

  @Put()
  async updateProfile(@Req() req: Request, @Body() updateData: StudentProfileData): Promise<{ success: boolean; message: string }> {
    const client = this.supabaseService.getClient();
    const userId = this.getUserIdFromToken(req);

    // Récupération de l'ID étudiant
    const { data: studentData, error: studentError } = await client
      .from('student')
      .select('id_student')
      .eq('id_compte', userId)
      .maybeSingle();

    if (studentError || !studentData) {
      throw new HttpException('Étudiant non trouvé', HttpStatus.NOT_FOUND);
    }

    const idStudent = studentData.id_student;

    // Mise à jour de l'email et username
    const { error: compteError } = await client
      .from('compte')
      .update({ 
        email: updateData.email, 
        username: updateData.username 
      })
      .eq('id_compte', userId);

    if (compteError) {
      throw new HttpException('Erreur lors de la mise à jour du compte', HttpStatus.INTERNAL_SERVER_ERROR);
    }

    // Mise à jour des données de l'étudiant
    const { error: studentUpdateError } = await client
      .from('student')
      .update({
        prenom_apprenant: updateData.firstName,
        nom_apprenant: updateData.lastName,
        ville_apprenant: updateData.ville,
        specialite_interet: updateData.specialiteInteret,
        dispo_suivi_formations: updateData.dispoSuiviFormations,
      })
      .eq('id_student', idStudent);

    if (studentUpdateError) {
      throw new HttpException('Erreur lors de la mise à jour du profil étudiant', HttpStatus.INTERNAL_SERVER_ERROR);
    }

    return { success: true, message: 'Profil mis à jour avec succès !' };
  }

  @Get('enrolled-courses')
  async getEnrolledCourses(@Req() req: Request): Promise<EnrolledCourse[]> {
    const client = this.supabaseService.getClient();
    const userId = this.getUserIdFromToken(req);

    console.log('🔍 [ENROLLED COURSES] Starting fetch for userId:', userId);

    // Récupération de l'ID étudiant
    const { data: studentData, error: studentError } = await client
      .from('student')
      .select('id_student')
      .eq('id_compte', userId)
      .maybeSingle();

    console.log('📊 [STUDENT ID]:', studentData);
    console.log('❌ [STUDENT ERROR]:', studentError);

    if (studentError || !studentData) {
      console.error('❌ [ERROR] Student not found');
      throw new HttpException('Étudiant non trouvé', HttpStatus.NOT_FOUND);
    }

    // Récupération des cours inscrits
    const { data: coursesData, error: coursesError } = await client
      .from('student_cours')
      .select(`
        date_inscription_cours,
        statut_cours,
        cours:id_cours (
          id_cours,
          titre_cours,
          description_cours,
          miniature_cours,
          prix_cours,
          niveau_cours,
          type_cours
        )
      `)
      .eq('id_student', studentData.id_student);

    console.log('📊 [COURSES RAW DATA]:', coursesData);
    console.log('❌ [COURSES ERROR]:', coursesError);

    if (coursesError) {
      console.error('❌ [ERROR] Courses query failed:', coursesError);
      throw new HttpException(`Erreur lors de la récupération des cours inscrits: ${coursesError.message}`, HttpStatus.INTERNAL_SERVER_ERROR);
    }

    const result = coursesData?.map((item: any) => ({
      id_cours: item.cours.id_cours,
      titre_cours: item.cours.titre_cours,
      description_cours: item.cours.description_cours,
      miniature_cours: item.cours.miniature_cours,
      prix_cours: item.cours.prix_cours,
      niveau_cours: item.cours.niveau_cours,
      type_cours: item.cours.type_cours,
      date_inscription_cours: item.date_inscription_cours,
      statut_cours: item.statut_cours,
    })) || [];

    console.log('✅ [COURSES RESULT]:', result.length, 'courses found');

    return result;
  }

 @Get('enrolled-workshops')
async getEnrolledWorkshops(@Req() req: Request): Promise<EnrolledWorkshop[]> {
  const client = this.supabaseService.getClient();
  const userId = this.getUserIdFromToken(req);

  const { data: studentData, error: studentError } = await client
    .from('student')
    .select('id_student')
    .eq('id_compte', userId)
    .maybeSingle();

  if (studentError || !studentData) {
    throw new HttpException('Étudiant non trouvé', HttpStatus.NOT_FOUND);
  }

  const { data: workshopsData, error: workshopsError } = await client
    .from('student_atelier')
    .select(`
      date_student_atelier,
      atelier:id_atelier (
        id_atelier,
        titre_atelier,
        description_atelier,
        image_url,
        date_debut_atelier,
        date_fin_atelier,
        prix_atelier,
        niveau_atelier,
        adresse_atelier
      )
    `)
    .eq('id_student', studentData.id_student);

  if (workshopsError) {
    console.error('❌ [ERROR] Workshops query failed:', workshopsError);
    throw new HttpException(`Erreur lors de la récupération des ateliers inscrits: ${workshopsError.message}`, HttpStatus.INTERNAL_SERVER_ERROR);
  }

  return workshopsData?.map((item: any) => ({
    id_atelier: item.atelier.id_atelier,
    titre_atelier: item.atelier.titre_atelier,
    description_atelier: item.atelier.description_atelier,
    image_url: item.atelier.image_url,
    date_debut_atelier: item.atelier.date_debut_atelier,
    heure_debut_atelier: '', // Ou calculez-le depuis date_debut_atelier si c'est un timestamp
    prix_atelier: item.atelier.prix_atelier,
    niveau_atelier: item.atelier.niveau_atelier,
    adresse_atelier: item.atelier.adresse_atelier,
    date_student_atelier: item.date_student_atelier,
  })) || [];
}

  @Get('purchased-ebooks')
  async getPurchasedEbooks(@Req() req: Request): Promise<PurchasedEbook[]> {
    const client = this.supabaseService.getClient();
    const userId = this.getUserIdFromToken(req);

    const { data: studentData, error: studentError } = await client
      .from('student')
      .select('id_student')
      .eq('id_compte', userId)
      .maybeSingle();

    if (studentError || !studentData) {
      throw new HttpException('Étudiant non trouvé', HttpStatus.NOT_FOUND);
    }

    const { data: ebooksData, error: ebooksError } = await client
      .from('student_ebook')
      .select(`
        ebook:id_ebook (
          id_ebook,
          titre_ebook,
          description_ebook,
          miniature_ebook,
          nombre_page_ebook,
          prix_ebook,
          niveau_ebook,
          type_ebook
        )
      `)
      .eq('id_student', studentData.id_student);

    if (ebooksError) {
      throw new HttpException('Erreur lors de la récupération des ebooks achetés', HttpStatus.INTERNAL_SERVER_ERROR);
    }

    return ebooksData?.map((item: any) => ({
      id_ebook: item.ebook.id_ebook,
      titre_ebook: item.ebook.titre_ebook,
      description_ebook: item.ebook.description_ebook,
      miniature_ebook: item.ebook.miniature_ebook,
      nombre_page_ebook: item.ebook.nombre_page_ebook,
      prix_ebook: item.ebook.prix_ebook,
      niveau_ebook: item.ebook.niveau_ebook,
      type_ebook: item.ebook.type_ebook,
    })) || [];
  }
}