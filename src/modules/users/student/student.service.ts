import { Injectable, BadRequestException } from '@nestjs/common';
import { SupabaseService } from '../../../supabase/supabase.service';
import * as bcrypt from 'bcrypt';

interface StudentFormData {
  username: string;
  password: string;
  email: string;
  firstName: string;
  lastName: string;
  city: string;
  hoursAvailable: string;
  specialty: string;
}

@Injectable()
export class StudentService {
  constructor(private readonly supabaseService: SupabaseService) {}

  async registerStudent(
    formData: StudentFormData,
    avatarFile?: Express.Multer.File,
  ): Promise<{ message: string; id_compte: number }> {
    const client = this.supabaseService.getClient();
    const saltRounds = 10;

    try {
      // 1. Vérifier si l'email existe déjà
      const { data: existingEmail } = await client
        .from('compte')
        .select('id_compte')
        .eq('email', formData.email)
        .single();

      if (existingEmail) {
        throw new BadRequestException('Email already exists');
      }

      // 2. Vérifier si le username existe déjà
      const { data: existingUsername } = await client
        .from('compte')
        .select('id_compte')
        .eq('username', formData.username)
        .single();

      if (existingUsername) {
        throw new BadRequestException('Username already exists');
      }

      // 3. Hash password
      const hashedPassword = await bcrypt.hash(formData.password, saltRounds);

      // 4. Upload avatar to Supabase Storage if provided
      let avatarUrl: string | null = null;
      if (avatarFile) {
        const fileExt = avatarFile.originalname.split('.').pop();
        const fileName = `student-${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        const filePath = `${fileName}`;

        // Upload file
        const { data: uploadData, error: uploadError } = await client.storage
          .from('avatars')
          .upload(filePath, avatarFile.buffer, {
            contentType: avatarFile.mimetype,
            upsert: false,
          });

        if (uploadError) {
          console.error('Upload error:', uploadError);
          throw new BadRequestException(`Avatar upload failed: ${uploadError.message}`);
        }

        // Get public URL
        const { data: urlData } = client.storage
          .from('avatars')
          .getPublicUrl(filePath);

        avatarUrl = urlData.publicUrl;
      }

      // 5. Insert into compte table
      const { data: compteData, error: compteError } = await client
        .from('compte')
        .insert({
          username: formData.username,
          password: hashedPassword,
          type_compte: 'apprenant',
          statut: 'active',
          email: formData.email,
          avatar_url: avatarUrl,
        })
        .select('id_compte')
        .single();

      if (compteError) {
        console.error('Compte error:', compteError);
        throw new BadRequestException(`Account creation failed: ${compteError.message}`);
      }

      const id_compte = compteData.id_compte;

      // 6. Insert into student table
      const { error: studentError } = await client.from('student').insert({
        id_compte,
        nom_apprenant: formData.lastName,
        prenom_apprenant: formData.firstName,
        ville_apprenant: formData.city,
        dispo_suivi_formations: formData.hoursAvailable,
        specialite_interet: formData.specialty,
      });

      if (studentError) {
        console.error('Student error:', studentError);
        
        // Rollback: delete compte if student insert fails
        await client.from('compte').delete().eq('id_compte', id_compte);
        
        // Delete uploaded avatar if exists
        if (avatarUrl) {
          const filePath = avatarUrl.split('/').pop();
          if (filePath) {
            await client.storage.from('avatars').remove([filePath]);
          }
        }
        
        throw new BadRequestException(`Student profile creation failed: ${studentError.message}`);
      }

      return { 
        message: 'Registration successful', 
        id_compte 
      };
    } catch (error: any) {
      console.error('Registration error:', error);
      throw new BadRequestException(`Registration failed: ${error.message}`);
    }
  }

  // Helper method to delete avatar
  async deleteAvatar(avatarUrl: string): Promise<void> {
    if (!avatarUrl) return;
    
    const client = this.supabaseService.getClient();
    const fileName = avatarUrl.split('/').pop();
    
    if (fileName) {
      await client.storage.from('avatars').remove([fileName]);
    }
  }
}