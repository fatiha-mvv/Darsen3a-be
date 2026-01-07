import { Injectable, UnauthorizedException } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private readonly supabaseService: SupabaseService,
    private readonly jwtService: JwtService
    
  ) {}

  async login(dto: LoginDto) {
    const supabase = this.supabaseService.getClient();

    // 1. Récupérer l'utilisateur par email
    const { data, error } = await supabase
      .from('compte')
      .select('*')
      .eq('email', dto.email)
      .single();

    if (error || !data) {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }

    // 2. Vérifier le mot de passe (trim pour les espaces CHAR)
    const passwordHash = data.password.trim();
    const isMatch = await bcrypt.compare(dto.password, passwordHash);

    if (!isMatch) {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }

    // 3. Trim du statut pour éviter les espaces CHAR
    const statutTrimmed = data.statut?.trim();
  let username = data.username?.trim();

    // 4. Vérifier le statut pour les trainers désactivés
    if (data.type_compte === 'trainer' && statutTrimmed === 'deactive') {
      // Générer un token limité pour la page d'attente
      const payload = { 
        sub: data.id_compte, 
        email: data.email,
        role: data.type_compte,
        statut: statutTrimmed
      };
      const token = this.jwtService.sign(payload);

      return { 
        token, 
        role: data.type_compte,
        statut: statutTrimmed, // Important pour la redirection
        user: {
          id: data.id_compte,
          email: data.email,
          nom: data.nom,
          prenom: data.prenom
        }
      };
    }

    // 5. Générer JWT normal pour les comptes activés
    const payload = { 
      sub: data.id_compte, 
      email: data.email,
      role: data.type_compte,
      statut: statutTrimmed || 'active',
       username: username 
    };
    const token = this.jwtService.sign(payload);

    return { 
      token, 
      role: data.type_compte,
      statut: statutTrimmed || 'active',
      user: {
        id: data.id_compte,
        email: data.email,
        nom: data.nom,
        prenom: data.prenom,
         username: username 
      }
    };
  }

  // Méthode utilitaire pour hasher un mot de passe
  async hashPassword(password: string): Promise<string> {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
  }

  // Méthode pour vérifier le token
  async verifyToken(token: string) {
    try {
      return this.jwtService.verify(token);
    } catch (error) {
      throw new UnauthorizedException('Token invalide ou expiré');
    }
  }

  // Méthode pour vérifier le statut d'un trainer
  async checkTrainerStatus(userId: number) {
    const supabase = this.supabaseService.getClient();
    
    const { data, error } = await supabase
      .from('compte')
      .select('statut, type_compte')
      .eq('id_compte', userId)
      .single();

    if (error || !data) {
      throw new UnauthorizedException('Utilisateur non trouvé');
    }

    const statutTrimmed = data.statut?.trim();

    return {
      statut: statutTrimmed,
      isActivated: statutTrimmed === 'active'
    };
  }

  //
  async getStudentProfile(idCompte: number) {
  const supabase = this.supabaseService.getClient();

  const { data: student, error } = await supabase
    .from('student')
   .select('*')
    .eq('id_compte', idCompte)
    .single();

  if (error || !student) {
    throw new UnauthorizedException('Profil étudiant introuvable');
  }

  return { ...student, id_compte: idCompte, role: 'apprenant' };
}

async getTrainerProfile(idCompte: number) {
  const supabase = this.supabaseService.getClient();

  const { data: trainer, error } = await supabase
    .from('formateur')
    .select('*')
    .eq('id_compte', idCompte)
    .single();

  if (error || !trainer) {
    throw new UnauthorizedException('Profil formateur introuvable');
  }

  return { ...trainer, id_compte: idCompte, role: 'trainer' };
}

}