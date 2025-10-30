import { Injectable, UnauthorizedException } from '@nestjs/common';
import { SupabaseService } from '../../../supabase/supabase.service';
import { MailerService } from '@nestjs-modules/mailer';
import { Trainer } from '../interfaces/trainer.interface';


@Injectable()
export class TrainerRequestsService {
  constructor(
    private supabase: SupabaseService,
    private mailerService: MailerService,
  ) {}

  async getPendingTrainers(): Promise<Trainer[]> {
    const { data, error } = await this.supabase.getClient()
      .from('formateur')
      .select(`
        id_formateur,
        id_compte,
        nom_formateur,
        prenom_formateur,
        compte (
          id_compte,
          email,
          statut
        )
      `) as unknown as { data: Trainer[]; error: any };

    if (error) {
      console.error('❌ Error fetching pending trainers:', error);
      throw new UnauthorizedException('Erreur lors de la récupération des formateurs');
    }

    if (!data || data.length === 0) {
      console.log('⚠️ Aucun formateur trouvé dans la base.');
      return [];
    }

    // 🔍 Debug des données reçues
    console.log('✅ Raw data from Supabase:', data);

    // ✅ Filtrer uniquement ceux dont le compte a un statut "pending"
    const pendingTrainers = data.filter(
      (trainer) => trainer.compte?.statut === 'pending'
    );

    console.log(`🧾 Found ${pendingTrainers.length} pending trainers`);

    // ✅ Reformater les données pour le frontend (facultatif)
    return pendingTrainers.map((trainer) => ({
      id_formateur: trainer.id_formateur,
      id_compte: trainer.id_compte,
      nom_formateur: trainer.nom_formateur,
      prenom_formateur: trainer.prenom_formateur,
      compte: {
        id_compte: trainer.compte.id_compte,
        email: trainer.compte.email,
        statut: trainer.compte.statut,
      },
    }));
  }

  


  // Validate a trainer
async validateTrainer(formateurId: number, dto: { action: 'accept' | 'reject' }): Promise<void> {
  const { data: formateur, error } = await this.supabase.getClient()
    .from('formateur')
    .select('id_formateur, id_compte')
    .eq('id_formateur', formateurId)
    .single();
  if (error || !formateur) throw new UnauthorizedException('Formateur non trouvé');

  console.log('Validating trainer with action:', dto.action); // Debug the action

  if (dto.action === 'accept') {
    await this.supabase.getClient()
      .from('compte')
      .update({ statut: 'active' })
      .eq('id_compte', formateur.id_compte);
    console.log(`Trainer account updated to active for formateur ID: ${formateurId}`);
  } else { // reject
    await this.supabase.getClient()
      .from('formateur')
      .delete()
      .eq('id_formateur', formateurId);
    await this.supabase.getClient()
      .from('compte')
      .delete()
      .eq('id_compte', formateur.id_compte);
    console.log(`Trainer account deleted for formateur ID: ${formateurId}`);
  }
}

//return les details de meetings d'un formateur 
  async getMeetingDetails(formateurId: number): Promise<any> { // Should be updated to match MeetingDetails interface
    const { data, error } = await this.supabase.getClient()
      .from('meeting')
      .select('id_formateur, type_meeting, date_meeting, id_heure_meeting, lien_meeting')
      .eq('id_formateur', formateurId)
      .single();
      console.log('📊 Meeting data from database:', data); // Vérifie le type_meetin

    if (error || !data) {
      throw new UnauthorizedException('Détails de la réunion non trouvés');
    }

    const { data: formateur, error: formateurError } = await this.supabase.getClient()
      .from('formateur')
      .select('nom_formateur, prenom_formateur')
      .eq('id_formateur', formateurId)
      .single();

    if (formateurError || !formateur) {
      throw new UnauthorizedException('Formateur non trouvé');
    }

    const { data: timeSlot, error: timeSlotError } = await this.supabase.getClient()
      .from('heure_meeting')
      .select('time_slot')
      .eq('id_heure_meeting', data.id_heure_meeting)
      .single();

    if (timeSlotError || !timeSlot) {
      throw new UnauthorizedException('Détail de l\'heure de réunion non trouvé');
    }

    return {
      trainerName: `${formateur.prenom_formateur} ${formateur.nom_formateur}`,
      type: data.type_meeting as 'videoconference' | 'whatsapp',
      date: data.date_meeting,
      timeSlot: timeSlot.time_slot,
      zoomLink: data.lien_meeting ?? null,
    };
  }

async updateTrainerStatus(formateurId: number, newStatus: string): Promise<void> {
  const { data: formateur, error } = await this.supabase.getClient()
    .from('formateur')
    .select('id_compte')
    .eq('id_formateur', formateurId)
    .single();

  if (error || !formateur) {
    throw new UnauthorizedException('Formateur non trouvé');
  }

  const { error: updateError } = await this.supabase.getClient()
    .from('compte')
    .update({ statut: newStatus })
    .eq('id_compte', formateur.id_compte);

  if (updateError) {
    throw new UnauthorizedException('Erreur lors de la mise à jour du statut');
  }

  console.log(`✅ Trainer ${formateurId} status updated to: ${newStatus}`);
} 

async updateMeetingLink(formateurId: number, zoomLink: string ): Promise<void> {
  // Met à jour le champ lien_meeting pour le formateur
  const { error } = await this.supabase.getClient()
    .from('meeting')
    .update({ lien_meeting: zoomLink })
    .eq('id_formateur', formateurId);

  if (error) {
    console.error('Erreur lors de la mise à jour du lien de réunion :', error);
    throw new Error('Impossible de mettre à jour le lien de réunion');
  }

  console.log(`✅ Lien de réunion mis à jour pour le formateur ${formateurId}`);
}



  async sendMeetingEmail(formateurId: number, meeting: any): Promise<boolean> {
    const { data: formateur, error } = await this.supabase.getClient()
      .from('formateur')
      .select('id_formateur, id_compte, compte(email)')
      .eq('id_formateur', formateurId)
      .single();
    if (error || !formateur) throw new UnauthorizedException('Formateur non trouvé');

    console.log('Formateur data for email:', formateur); // Debug the raw data

    const compteEmail = (formateur.compte as any)?.email || (Array.isArray(formateur.compte) ? formateur.compte[0]?.email : null);
    if (!compteEmail) throw new UnauthorizedException('Email du formateur non trouvé');

    const emailContent = meeting.type === 'videoconference'
      ? `Cher ${meeting.trainerName},\n\nVotre réunion est prévue pour le ${meeting.date} à ${meeting.timeSlot}. Veuillez rejoindre via ce lien Zoom : ${meeting.zoomLink || 'À définir'}.`
      : `Cher ${meeting.trainerName},\n\nVotre réunion est prévue pour le ${meeting.date} à ${meeting.timeSlot}. Veuillez nous contacter via WhatsApp pour les détails.`;

   try{
      await this.mailerService.sendMail({
      to: compteEmail,
      subject: 'Confirmation de Réunion',
      text: emailContent,
      });
      return true;
   }
    catch(err){
      console.error('Erreur lors de l’envoi de l’e-mail:', err);
      return false; // ❌ e-mail non envoyé
   }
  }

  async sendMeetingEmailAndUpdateStatus(formateurId: number, meeting: any) {
    //update lien_meeting dans meeting
    const zoomLink = meeting.zoomLink ?? null;
    //Mettre à jour le lien uniquement si zoomLink n'est pas null
    if (zoomLink) {
      await this.updateMeetingLink(formateurId, zoomLink);
    }

    //envoi demail de confirmation de meeting
    const emailSent = await this.sendMeetingEmail(formateurId, meeting);
    if (!emailSent) {
      throw new Error('Impossible d’envoyer l’e-mail, le statut ne sera pas mis à jour.');
    }
    //changer le statut de trainer vers meeting scheduled
    await this.updateTrainerStatus(formateurId, 'meeting_scheduled');
    return { message: 'Réunion confirmée et statut mis à jour' };
}


  



async getScheduledTrainers(): Promise<Trainer[]> {
  const { data, error } = await this.supabase.getClient()
    .from('formateur')
    .select(`
      id_formateur,
      id_compte,
      nom_formateur,
      prenom_formateur,
      compte (
        id_compte,
        email,
        statut
      )
    `) as unknown as { data: Trainer[]; error: any };

  if (error) {
    console.error('❌ Error fetching scheduled trainers:', error);
    throw new UnauthorizedException('Erreur lors de la récupération des formateurs programmés');
  }

  if (!data || data.length === 0) {
    console.log('⚠️ Aucun formateur programmé trouvé dans la base.');
    return [];
  }

  // Filtrer uniquement ceux dont le compte a un statut "meeting_scheduled"
  const scheduledTrainers = data.filter(
    (trainer) => trainer.compte?.statut === 'meeting_scheduled'
  );

  console.log(`📅 Found ${scheduledTrainers.length} scheduled trainers`);

  return scheduledTrainers.map((trainer) => ({
    id_formateur: trainer.id_formateur,
    id_compte: trainer.id_compte,
    nom_formateur: trainer.nom_formateur,
    prenom_formateur: trainer.prenom_formateur,
    compte: {
      id_compte: trainer.compte.id_compte,
      email: trainer.compte.email,
      statut: trainer.compte.statut,
    },
  }));
}


}