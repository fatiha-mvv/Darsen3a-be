import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { EbookController } from './ebook.controller';
import { EbookService } from './ebook.service';
import { SupabaseModule } from '../../supabase/supabase.module';
import * as multer from 'multer';
import { NotificationModule } from '../notifications/notification.module';

@Module({
  imports: [
    SupabaseModule,
    NotificationModule,
    MulterModule.register({
      storage: multer.memoryStorage(),
      limits: {
        fileSize: 52428800, // 50MB
        files: 2, // Maximum 2 fichiers
      },
      fileFilter: (req, file, cb) => {
        console.log('Multer received file:', file.fieldname, file.originalname);
        cb(null, true);
      },
    }),
  ],
  controllers: [EbookController],
  providers: [EbookService],
  exports: [EbookService],
})
export class EbookModule {}