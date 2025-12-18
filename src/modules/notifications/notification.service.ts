import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';
import { CreateNotificationDto, UpdateNotificationDto } from './dto/create-notification.dto';

@Injectable()
export class NotificationService {
  constructor(private readonly supabaseService: SupabaseService) {}

  /**
   * Créer une nouvelle notification
   */
  async createNotification(createNotificationDto: CreateNotificationDto) {
    const client = this.supabaseService.getClient();

    try {
      // Vérifier que le compte existe
      const { data: compte, error: compteError } = await client
        .from('compte')
        .select('id_compte')
        .eq('id_compte', createNotificationDto.id_compte)
        .single();

      if (compteError || !compte) {
        console.error('Compte error:', compteError);
        throw new BadRequestException('Compte non trouvé');
      }

      // Créer la notification
      const notificationData = {
        id_compte: createNotificationDto.id_compte,
        contenu: createNotificationDto.contenu,
        est_lu: createNotificationDto.est_lu || false,
        date_envoi: new Date().toISOString(),
      };

      console.log('Creating notification:', notificationData);

      const { data: notification, error: notificationError } = await client
        .from('notifications')
        .insert([notificationData])
        .select()
        .single();

      if (notificationError) {
        console.error('Database insert error:', notificationError);
        throw new BadRequestException(`Erreur lors de la création de la notification: ${notificationError.message}`);
      }

      console.log('Notification created successfully:', notification);
      return notification;
    } catch (error: any) {
      console.error('Service error:', error);
      throw new BadRequestException(`Erreur lors de la création de la notification: ${error.message}`);
    }
  }

  /**
   * Récupérer toutes les notifications d'un compte
   */
  async getNotificationsByCompte(compteId: number) {
    const client = this.supabaseService.getClient();

    try {
      // Vérifier que le compte existe
      const { data: compte, error: compteError } = await client
        .from('compte')
        .select('id_compte')
        .eq('id_compte', compteId)
        .single();

      if (compteError || !compte) {
        throw new BadRequestException('Compte non trouvé');
      }

      const { data: notifications, error } = await client
        .from('notifications')
        .select('*')
        .eq('id_compte', compteId)
        .order('date_envoi', { ascending: false });

      if (error) {
        throw new BadRequestException(`Erreur lors de la récupération des notifications: ${error.message}`);
      }

      return notifications || [];
    } catch (error: any) {
      console.error('Service error:', error);
      throw new BadRequestException(`Erreur lors de la récupération des notifications: ${error.message}`);
    }
  }

  /**
   * Récupérer les notifications non lues d'un compte
   */
  async getUnreadNotifications(compteId: number) {
    const client = this.supabaseService.getClient();

    try {
      const { data: notifications, error } = await client
        .from('notifications')
        .select('*')
        .eq('id_compte', compteId)
        .eq('est_lu', false)
        .order('date_envoi', { ascending: false });

      if (error) {
        throw new BadRequestException(`Erreur lors de la récupération des notifications: ${error.message}`);
      }

      return notifications || [];
    } catch (error: any) {
      console.error('Service error:', error);
      throw new BadRequestException(`Erreur lors de la récupération des notifications: ${error.message}`);
    }
  }

  /**
   * Compter les notifications non lues
   */
  async getUnreadCount(compteId: number) {
    const client = this.supabaseService.getClient();

    try {
      const { data: notifications, error } = await client
        .from('notifications')
        .select('id', { count: 'exact' })
        .eq('id_compte', compteId)
        .eq('est_lu', false);

      if (error) {
        throw new BadRequestException(`Erreur lors du comptage: ${error.message}`);
      }

      return notifications?.length || 0;
    } catch (error: any) {
      console.error('Service error:', error);
      throw new BadRequestException(`Erreur lors du comptage: ${error.message}`);
    }
  }

  /**
   * Marquer une notification comme lue
   */
  async markAsRead(notificationId: number, compteId: number) {
    const client = this.supabaseService.getClient();

    try {
      // Vérifier que la notification existe et appartient au compte
      const { data: existingNotification, error: fetchError } = await client
        .from('notifications')
        .select('*')
        .eq('id', notificationId)
        .eq('id_compte', compteId)
        .single();

      if (fetchError || !existingNotification) {
        throw new NotFoundException('Notification non trouvée ou accès non autorisé');
      }

      // Marquer comme lue
      const { data: updatedNotification, error: updateError } = await client
        .from('notifications')
        .update({ est_lu: true })
        .eq('id', notificationId)
        .eq('id_compte', compteId)
        .select()
        .single();

      if (updateError) {
        console.error('Database update error:', updateError);
        throw new BadRequestException(`Erreur lors de la mise à jour: ${updateError.message}`);
      }

      console.log('Notification marked as read:', updatedNotification);
      return updatedNotification;
    } catch (error: any) {
      console.error('Service error:', error);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(`Erreur lors de la mise à jour: ${error.message}`);
    }
  }

  /**
   * Marquer toutes les notifications d'un compte comme lues
   */
  async markAllAsRead(compteId: number) {
    const client = this.supabaseService.getClient();

    try {
      const { data: updatedNotifications, error: updateError } = await client
        .from('notifications')
        .update({ est_lu: true })
        .eq('id_compte', compteId)
        .eq('est_lu', false)
        .select();

      if (updateError) {
        console.error('Database update error:', updateError);
        throw new BadRequestException(`Erreur lors de la mise à jour: ${updateError.message}`);
      }

      console.log(`${updatedNotifications?.length || 0} notifications marked as read`);
      return {
        success: true,
        count: updatedNotifications?.length || 0,
      };
    } catch (error: any) {
      console.error('Service error:', error);
      throw new BadRequestException(`Erreur lors de la mise à jour: ${error.message}`);
    }
  }

  /**
   * Supprimer une notification
   */
  async deleteNotification(notificationId: number, compteId: number) {
    const client = this.supabaseService.getClient();

    try {
      // Vérifier que la notification existe et appartient au compte
      const { data: existingNotification, error: fetchError } = await client
        .from('notifications')
        .select('*')
        .eq('id', notificationId)
        .eq('id_compte', compteId)
        .single();

      if (fetchError || !existingNotification) {
        throw new NotFoundException('Notification non trouvée ou accès non autorisé');
      }

      // Supprimer la notification
      const { error: deleteError } = await client
        .from('notifications')
        .delete()
        .eq('id', notificationId)
        .eq('id_compte', compteId);

      if (deleteError) {
        console.error('Database delete error:', deleteError);
        throw new BadRequestException(`Erreur lors de la suppression: ${deleteError.message}`);
      }

      console.log('Notification deleted successfully:', notificationId);
      return { success: true };
    } catch (error: any) {
      console.error('Service error:', error);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(`Erreur lors de la suppression: ${error.message}`);
    }
  }

  /**
   * Supprimer toutes les notifications lues d'un compte
   */
  async deleteReadNotifications(compteId: number) {
    const client = this.supabaseService.getClient();

    try {
      const { data: deletedNotifications, error: deleteError } = await client
        .from('notifications')
        .delete()
        .eq('id_compte', compteId)
        .eq('est_lu', true)
        .select();

      if (deleteError) {
        console.error('Database delete error:', deleteError);
        throw new BadRequestException(`Erreur lors de la suppression: ${deleteError.message}`);
      }

      console.log(`${deletedNotifications?.length || 0} notifications deleted`);
      return {
        success: true,
        count: deletedNotifications?.length || 0,
      };
    } catch (error: any) {
      console.error('Service error:', error);
      throw new BadRequestException(`Erreur lors de la suppression: ${error.message}`);
    }
  }

  /**
   * Récupérer une notification par ID
   */
  async getNotificationById(notificationId: number, compteId: number) {
    const client = this.supabaseService.getClient();

    try {
      const { data: notification, error } = await client
        .from('notifications')
        .select('*')
        .eq('id', notificationId)
        .eq('id_compte', compteId)
        .single();

      if (error || !notification) {
        throw new NotFoundException('Notification non trouvée');
      }

      return notification;
    } catch (error: any) {
      console.error('Service error:', error);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(`Erreur lors de la récupération: ${error.message}`);
    }
  }
}