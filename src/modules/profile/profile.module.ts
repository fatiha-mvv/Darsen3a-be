import { Module } from '@nestjs/common';
import { ProfileController } from './profile.controller';
import { SupabaseModule } from '../../supabase/supabase.module';
import {PublicProfileController}  from  './public-profile.controller';
//for public profile shown for students and people
import { PublicCoursesController } from '../courses/public-courses.controller';
import { PublicWorkshopsController } from '../workshops/public-workshops.controller';
import { PublicEbooksController } from '../ebooks/public-ebooks.controller';

@Module({
  imports: [SupabaseModule],
  controllers: [
    ProfileController,
    PublicProfileController,
    PublicEbooksController,
    PublicCoursesController,
    PublicWorkshopsController
  ],
})
export class ProfileModule {}