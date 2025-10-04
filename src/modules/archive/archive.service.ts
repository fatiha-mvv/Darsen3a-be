import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';
import { CreateArchiveDto } from './dto/create-archive.dto';

@Injectable()
export class ArchiveService {
  constructor(private readonly supabaseService: SupabaseService) {}

  async createArchive(dto: CreateArchiveDto) {
    const supabase = this.supabaseService.getClient();
    const { data, error } = await supabase
      .from('archive')
      .insert([dto])
      .select();

    if (error) throw new Error(error.message);
    return data;
  }

  async getAll() {
    const supabase = this.supabaseService.getClient();
    const { data, error } = await supabase.from('archive').select('*');
    if (error) throw new Error(error.message);
    return data;
  }
}
