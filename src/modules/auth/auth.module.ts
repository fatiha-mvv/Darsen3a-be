import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { SupabaseService } from '../../supabase/supabase.service';
import { JwtModule } from '@nestjs/jwt';
import { JwtAuthGuard } from './guards/jwt.guard';
import { RolesGuard } from './guards/roles.guard';


@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'secretKey', // mettre dans .env
      signOptions: { expiresIn: '1h' },
    }),
  ],
  providers: [AuthService, SupabaseService ,JwtAuthGuard,
    RolesGuard],
  controllers: [AuthController],
  exports: [AuthService, JwtAuthGuard, RolesGuard], // Export pour utilisation dans d'autres modules
})
export class AuthModule {}
