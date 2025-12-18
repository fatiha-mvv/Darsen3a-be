import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Param,
  Query,
  Body,
  BadRequestException,
  ParseIntPipe,
} from '@nestjs/common';
import { NotificationService } from './notification.service';
import { CreateNotificationDto, MarkAsReadDto } from './dto/create-notification.dto';

@Controller('api/notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  /**
   * POST /api/notifications - Créer une nouvelle notification
   */
  @Post()
  async createNotification(@Body() createNotificationDto: CreateNotificationDto) {
    try {
      const notification = await this.notificationService.createNotification(createNotificationDto);
      return {
        success: true,
        message: 'Notification créée avec succès',
        data: notification,
      };
    } catch (error) {
      console.error('Controller error:', error);
      throw new BadRequestException(error.message);
    }
  }

  /**
   * GET /api/notifications?compteId=123 - Récupérer toutes les notifications d'un compte
   */
  @Get()
  async getNotifications(@Query('compteId', ParseIntPipe) compteId: number) {
    try {
      if (!compteId) {
        throw new BadRequestException('compteId est requis');
      }

      const notifications = await this.notificationService.getNotificationsByCompte(compteId);
      return {
        success: true,
        data: notifications,
        count: notifications.length,
      };
    } catch (error) {
      console.error('Controller error:', error);
      throw new BadRequestException(error.message);
    }
  }

  /**
   * GET /api/notifications/unread?compteId=123 - Récupérer les notifications non lues
   */
  @Get('unread')
  async getUnreadNotifications(@Query('compteId', ParseIntPipe) compteId: number) {
    try {
      if (!compteId) {
        throw new BadRequestException('compteId est requis');
      }

      const notifications = await this.notificationService.getUnreadNotifications(compteId);
      return {
        success: true,
        data: notifications,
        count: notifications.length,
      };
    } catch (error) {
      console.error('Controller error:', error);
      throw new BadRequestException(error.message);
    }
  }

  /**
   * GET /api/notifications/unread/count?compteId=123 - Compter les notifications non lues
   */
  @Get('unread/count')
  async getUnreadCount(@Query('compteId', ParseIntPipe) compteId: number) {
    try {
      if (!compteId) {
        throw new BadRequestException('compteId est requis');
      }

      const count = await this.notificationService.getUnreadCount(compteId);
      return {
        success: true,
        count: count,
      };
    } catch (error) {
      console.error('Controller error:', error);
      throw new BadRequestException(error.message);
    }
  }

  /**
   * GET /api/notifications/:id?compteId=123 - Récupérer une notification par ID
   */
  @Get(':id')
  async getNotificationById(
    @Param('id', ParseIntPipe) id: number,
    @Query('compteId', ParseIntPipe) compteId: number,
  ) {
    try {
      if (!compteId) {
        throw new BadRequestException('compteId est requis');
      }

      const notification = await this.notificationService.getNotificationById(id, compteId);
      return {
        success: true,
        data: notification,
      };
    } catch (error) {
      console.error('Controller error:', error);
      throw new BadRequestException(error.message);
    }
  }

  /**
   * PUT /api/notifications/:id/read - Marquer une notification comme lue
   */
  @Put(':id/read')
  async markAsRead(
    @Param('id', ParseIntPipe) id: number,
    @Body() markAsReadDto: MarkAsReadDto,
  ) {
    try {
      const notification = await this.notificationService.markAsRead(id, markAsReadDto.id_compte);
      return {
        success: true,
        message: 'Notification marquée comme lue',
        data: notification,
      };
    } catch (error) {
      console.error('Controller error:', error);
      throw new BadRequestException(error.message);
    }
  }

  /**
   * PUT /api/notifications/read-all - Marquer toutes les notifications comme lues
   */
  @Put('read-all')
  async markAllAsRead(@Body() markAsReadDto: MarkAsReadDto) {
    try {
      const result = await this.notificationService.markAllAsRead(markAsReadDto.id_compte);
      return {
        success: true,
        message: `${result.count} notification(s) marquée(s) comme lue(s)`,
        data: result,
      };
    } catch (error) {
      console.error('Controller error:', error);
      throw new BadRequestException(error.message);
    }
  }

  /**
   * DELETE /api/notifications/:id?compteId=123 - Supprimer une notification
   */
  @Delete(':id')
  async deleteNotification(
    @Param('id', ParseIntPipe) id: number,
    @Query('compteId', ParseIntPipe) compteId: number,
  ) {
    try {
      if (!compteId) {
        throw new BadRequestException('compteId est requis');
      }

      const result = await this.notificationService.deleteNotification(id, compteId);
      return {
        success: true,
        message: 'Notification supprimée avec succès',
        data: result,
      };
    } catch (error) {
      console.error('Controller error:', error);
      throw new BadRequestException(error.message);
    }
  }

  /**
   * DELETE /api/notifications/read/all?compteId=123 - Supprimer toutes les notifications lues
   */
  @Delete('read/all')
  async deleteReadNotifications(@Query('compteId', ParseIntPipe) compteId: number) {
    try {
      if (!compteId) {
        throw new BadRequestException('compteId est requis');
      }

      const result = await this.notificationService.deleteReadNotifications(compteId);
      return {
        success: true,
        message: `${result.count} notification(s) supprimée(s)`,
        data: result,
      };
    } catch (error) {
      console.error('Controller error:', error);
      throw new BadRequestException(error.message);
    }
  }
}