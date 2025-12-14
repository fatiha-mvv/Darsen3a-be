// admin.module.ts
import { Module } from '@nestjs/common';
import { TrainerRequestsModule } from './trainer_requests/trainer-requests.module';
import { UserManagementModule } from './user_management/user_management.module';
import { SharedAdminModule } from './shared-admin.module';
import { SupabaseService } from '../../supabase/supabase.service';
import { MailerModule } from '@nestjs-modules/mailer';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ProfileAdminModule } from './profile_admin/profile_admin.module';

@Module({
  imports: [
    ConfigModule,
    SharedAdminModule, 
    TrainerRequestsModule,
    UserManagementModule,
    ProfileAdminModule,
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => ({
        transport: {
          host: config.get<string>('SMTP_HOST'),
          port: config.get<number>('SMTP_PORT'),
          secure: false,
          auth: {
            user: config.get<string>('SMTP_USER'),
            pass: config.get<string>('SMTP_PASS'),
          },
          tls: {
            rejectUnauthorized: false,
          },
        },
        defaults: {
          from: `"Plateforme Artisanat" <${config.get<string>('SMTP_USER')}>`,
        },
      }),
    }),
  ],
  providers: [SupabaseService],
  exports: [SupabaseService],
})
export class AdminModule {}