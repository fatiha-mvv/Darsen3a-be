export interface Compte {
  id_compte: number;
  email: string;
  statut: string;
}

export interface Trainer {
  id_formateur: number;
  id_compte: number;
  nom_formateur: string;
  prenom_formateur: string;
  compte: Compte;
}
