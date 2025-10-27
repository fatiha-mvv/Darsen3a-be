import { Injectable, UnauthorizedException } from '@nestjs/common';
import { SupabaseService } from '../../../supabase/supabase.service';
@Injectable()
export class UserManagementService {
  constructor(
    private supabase: SupabaseService,
  ) {}

async getAllUsers(): Promise<any[]> {
  console.log("📡 [getAllUsers] → Chargement des utilisateurs (hors admin)...");

  const { data: comptes, error } = await this.supabase.getClient()
    .from('compte')
    .select(`
      id_compte,
      email,
      username,
      statut,
      type_compte,
      formateur:formateur(nom_formateur, prenom_formateur),
      student:student(nom_apprenant, prenom_apprenant)
    `)
    .in('statut', ['active', 'deactive'])   // ✅ uniquement comptes actifs ou désactivés
    .neq('type_compte', 'admin')            // ✅ exclure les comptes admin
    .order('id_compte', { ascending: true });

  if (error) {
    console.error("❌ Erreur Supabase (getAllUsers):", error);
    throw new UnauthorizedException("Erreur lors de la récupération des utilisateurs");
  }

  console.log(`✅ ${comptes.length} comptes trouvés.`);

  const users = comptes.map(compte => {
    // Vérifier si les relations sont des tableaux
    const formateurData = Array.isArray(compte.formateur) ? compte.formateur[0] : compte.formateur;
    const studentData = Array.isArray(compte.student) ? compte.student[0] : compte.student;

    // Récupérer nom et prenom selon le type de compte
    let nom = '';
    let prenom = '';

    if (compte.type_compte === 'formateur' && formateurData) {
      nom = formateurData.nom_formateur;
      prenom = formateurData.prenom_formateur;
    } else if (compte.type_compte === 'apprenant' && studentData) {
      nom = studentData.nom_apprenant;
      prenom = studentData.prenom_apprenant;
    }

    return {
      id_compte: compte.id_compte,
      email: compte.email,
      username: compte.username,
      statut: compte.statut,
      type_compte: compte.type_compte,
      nom: nom,
      prenom: prenom
    };
  });

  console.log("🎯 Données simplifiées prêtes à être renvoyées.");
  
  // Debug: Afficher un échantillon des données
  if (users.length > 0) {
    console.log("📊 Échantillon des données:", users.slice(0, 2));
  }
  
  return users;
}


async updateUserStatus(userId: number, newStatus: string): Promise<void> {
  const { error } = await this.supabase.getClient()
    .from('compte')
    .update({ statut: newStatus })
    .eq('id_compte', userId);

  if (error) {
    throw new UnauthorizedException('Erreur lors de la mise à jour du statut');
  }
}



}