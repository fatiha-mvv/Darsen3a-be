// src/modules/admin/profile_admin/profile_admin.service.ts
import { Injectable, NotFoundException, UnauthorizedException, ConflictException } from '@nestjs/common';
import { SupabaseService } from '../../../supabase/supabase.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class ProfileAdminService {
  constructor(private readonly supabaseService: SupabaseService) {}

  /**
   * Récupère le profil de l'administrateur
   */
  async getProfile(userId: number) {
    const supabase = this.supabaseService.getClient();

    const { data, error } = await supabase
      .from('compte')
      .select('id_compte, email, username, type_compte, statut, avatar_url')
      .eq('id_compte', userId)
      .eq('type_compte', 'admin')
      .single();

    if (error || !data) {
      throw new NotFoundException('Profil administrateur non trouvé');
    }

    // Nettoyer les chaînes CHAR
    const statutTrimmed = data.statut?.trim();
    const usernameTrimmed = data.username?.trim();

    return {
      id: data.id_compte,
      email: data.email,
      username: usernameTrimmed,
      role: data.type_compte,
      status: statutTrimmed,
      avatarUrl: data.avatar_url,
    };
  }

  /**
   * Met à jour le profil de l'administrateur
   */
  async updateProfile(userId: number, updateDto: UpdateProfileDto) {
    const supabase = this.supabaseService.getClient();

    // Vérifier que l'utilisateur existe et est admin
    const { data: existingUser, error: userError } = await supabase
      .from('compte')
      .select('id_compte, type_compte')
      .eq('id_compte', userId)
      .eq('type_compte', 'admin')
      .single();

    if (userError || !existingUser) {
      throw new UnauthorizedException('Accès non autorisé');
    }

    // Préparer les données à mettre à jour
    const updateData: any = {};

    if (updateDto.email !== undefined) {
      // Vérifier si l'email n'est pas déjà utilisé par un autre compte
      const { data: emailCheck } = await supabase
        .from('compte')
        .select('id_compte')
        .eq('email', updateDto.email)
        .neq('id_compte', userId)
        .single();

      if (emailCheck) {
        throw new ConflictException('Cet email est déjà utilisé');
      }
      updateData.email = updateDto.email;
    }

    if (updateDto.username !== undefined) {
      // Vérifier si le username n'est pas déjà utilisé par un autre compte
      const { data: usernameCheck } = await supabase
        .from('compte')
        .select('id_compte')
        .eq('username', updateDto.username.trim())
        .neq('id_compte', userId)
        .single();

      if (usernameCheck) {
        throw new ConflictException('Ce nom d\'utilisateur est déjà utilisé');
      }
      updateData.username = updateDto.username.trim();
    }

    if (updateDto.nom !== undefined) {
      updateData.nom = updateDto.nom;
    }

    if (updateDto.prenom !== undefined) {
      updateData.prenom = updateDto.prenom;
    }

    // Mettre à jour le profil
    const { data, error } = await supabase
      .from('compte')
      .update(updateData)
      .eq('id_compte', userId)
      .eq('type_compte', 'admin')
      .select('id_compte, email, username, type_compte, statut, avatar_url')
      .single();

    if (error) {
      throw new Error(`Erreur lors de la mise à jour: ${error.message}`);
    }

    // Nettoyer les chaînes CHAR
    const statutTrimmed = data.statut?.trim();
    const usernameTrimmed = data.username?.trim();

    return {
      id: data.id_compte,
      email: data.email,
      username: usernameTrimmed,
      role: data.type_compte,
      status: statutTrimmed,
      avatarUrl: data.avatar_url,
      message: 'Profil mis à jour avec succès',
    };
  }

  /**
   * Change le mot de passe de l'administrateur
   */
  async changePassword(userId: number, passwordDto: ChangePasswordDto) {
    const supabase = this.supabaseService.getClient();

    // Vérifier que l'utilisateur existe et est admin
    const { data: user, error: userError } = await supabase
      .from('compte')
      .select('id_compte, password, type_compte')
      .eq('id_compte', userId)
      .eq('type_compte', 'admin')
      .single();

    if (userError || !user) {
      throw new UnauthorizedException('Accès non autorisé');
    }

    // Vérifier que les nouveaux mots de passe correspondent
    if (passwordDto.newPassword !== passwordDto.confirmPassword) {
      throw new UnauthorizedException('Les nouveaux mots de passe ne correspondent pas');
    }

    // Vérifier que le nouveau mot de passe est différent de l'ancien
    if (passwordDto.currentPassword === passwordDto.newPassword) {
      throw new UnauthorizedException('Le nouveau mot de passe doit être différent de l\'ancien');
    }

    // Vérifier le mot de passe actuel
    const currentPasswordHash = user.password.trim();
    const isCurrentPasswordValid = await bcrypt.compare(
      passwordDto.currentPassword,
      currentPasswordHash,
    );

    if (!isCurrentPasswordValid) {
      throw new UnauthorizedException('Mot de passe actuel incorrect');
    }

    // Hasher le nouveau mot de passe
    const saltRounds = 10;
    const newPasswordHash = await bcrypt.hash(passwordDto.newPassword, saltRounds);

    // Mettre à jour le mot de passe
    const { error } = await supabase
      .from('compte')
      .update({ password: newPasswordHash })
      .eq('id_compte', userId)
      .eq('type_compte', 'admin');

    if (error) {
      throw new Error(`Erreur lors du changement de mot de passe: ${error.message}`);
    }

    return {
      message: 'Mot de passe changé avec succès',
    };
  }

  /**
   * Vérifie la force du mot de passe
   */
  async checkPasswordStrength(password: string) {
    const checks = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /\d/.test(password),
      special: /[@$!%*?&]/.test(password),
    };

    const score = Object.values(checks).filter(Boolean).length;
    const maxScore = Object.keys(checks).length;

    return {
      score,
      maxScore,
      checks,
      strength: score === maxScore ? 'fort' : score >= 3 ? 'moyen' : 'faible',
    };
  }

  /**
   * Met à jour l'avatar
   */
  async updateAvatar(userId: number, avatarUrl: string) {
    const supabase = this.supabaseService.getClient();

    const { data, error } = await supabase
      .from('compte')
      .update({ avatar_url: avatarUrl })
      .eq('id_compte', userId)
      .eq('type_compte', 'admin')
      .select('id_compte, email, username, avatar_url')
      .single();

    if (error) {
      throw new Error(`Erreur lors de la mise à jour de l'avatar: ${error.message}`);
    }

    return {
      id: data.id_compte,
      avatarUrl: data.avatar_url,
      message: 'Avatar mis à jour avec succès',
    };
  }
}