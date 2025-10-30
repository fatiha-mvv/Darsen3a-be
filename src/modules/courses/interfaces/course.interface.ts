// src/modules/courses/interfaces/course.interface.ts
export interface Course {
  id_cours: number;
  id_formateur: number;
  id_specialite: number;
  titre_cours: string;
  description_cours: string;
  niveau_cours: 'Débutant' | 'Intermediaire' | 'Avancé';
  prix_cours: number;
  date_creation_cours: string;
  type_cours: 'payant' | 'gratuit';
  miniature_cours: string;
  visibilite_cours: 'public' | 'private';
}

export interface Specialite {
  id_specialite: number;
  intitule_specialite: string;
  description_specialite: string;
}

export interface CreateCourseDto {
  id_formateur: number;
  id_specialite: number;
  titre_cours: string;
  description_cours: string;
  niveau_cours: 'Débutant' | 'Intermediaire' | 'Avancé';
  prix_cours: number;
  type_cours: 'payant' | 'gratuit';
  miniature_cours?: string;
  visibilite_cours: 'public' | 'private';
}

export interface UpdateCourseDto {
  id_specialite?: number;
  titre_cours?: string;
  description_cours?: string;
  niveau_cours?: 'Débutant' | 'Intermediaire' | 'Avancé';
  prix_cours?: number;
  type_cours?: 'payant' | 'gratuit';
  miniature_cours?: string;
  visibilite_cours?: 'public' | 'private';
}