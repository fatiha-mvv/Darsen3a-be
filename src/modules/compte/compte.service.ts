import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';
import * as bcrypt from 'bcrypt';
import { CreateCompteDto } from './dto/create-admin.dto';

@Injectable()
export class CompteService {
  constructor(private readonly supabaseService: SupabaseService) {}

  async create(dto: CreateCompteDto) {
    const supabase = this.supabaseService.getClient();

    // 1. Hash du mot de passe
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    // 2. Insertion dans Supabase
    const { data, error } = await supabase
      .from('compte')
      .insert([
        {
          username: dto.username,
          email: dto.email,
          password: hashedPassword,
          type_compte: dto.type_compte,
          statut: dto.statut ?? 'active',
          avatar_url: dto.avatar_url ?? null,
        },
      ])
      .select();

    if (error) {
      throw new Error(error.message);
    }

    return { message: 'Compte créé avec succès', data };
  }

  async findAll() {
    const supabase = this.supabaseService.getClient();
    const { data, error } = await supabase.from('compte').select('*');

    if (error) {
      throw new Error(error.message);
    }
    return data;
  }
}
