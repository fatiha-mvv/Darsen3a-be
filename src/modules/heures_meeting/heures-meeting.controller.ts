import { Controller, Get } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';

interface HeureMeeting {
  id_heure_meeting: number;
  time_slot_name: string; // Pour l'affichage
  time_slot: string; // Optionnel, pour détails
}

@Controller('api/heures-meeting')
export class HeuresMeetingController {
  constructor(private readonly supabaseService: SupabaseService) {
    console.log('HeuresMeetingController initialized');
  }

  @Get()
  async getHeuresMeeting(): Promise<HeureMeeting[]> {
    console.log('Fetching heures meeting from Supabase...');
    const client = this.supabaseService.getClient();
    const { data, error } = await client
      .from('heure_meeting') // Nom de la table en minuscules (ajustez si majuscules)
      .select('id_heure_meeting, time_slot_name, time_slot')
      .order('time_slot_name', { ascending: true });

    if (error) {
      console.error('Supabase error:', error);
      throw new Error(`Erreur lors de la récupération des heures de meeting: ${error.message}`);
    }

    console.log('Heures meeting fetched:', data);
    return data || [];
  }
}