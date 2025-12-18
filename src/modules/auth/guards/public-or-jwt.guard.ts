// // src/auth/guards/public-or-jwt.guard.ts
// import {
//   Injectable,
//   CanActivate,
//   ExecutionContext,
//   UnauthorizedException,
// } from '@nestjs/common';
// import { JwtService } from '@nestjs/jwt';
// import { Reflector } from '@nestjs/core';
// import { IS_PUBLIC_KEY } from '../../auth/decorators/public.decorator';

// @Injectable()
// export class PublicOrJwtGuard implements CanActivate {
//   constructor(
//     private jwtService: JwtService,
//     private reflector: Reflector,
//   ) {}

//   async canActivate(context: ExecutionContext): Promise<boolean> {
//     const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
//       context.getHandler(),
//       context.getClass(),
//     ]);

//     if (isPublic) {
//       return true; // Autorisé sans token
//     }

//     const request = context.switchToHttp().getRequest();
//     const token = this.extractTokenFromHeader(request);

//     if (!token) {
//       throw new UnauthorizedException('Token manquant');
//     }

//     try {
//       const payload = this.jwtService.verify(token);
//       request.user = payload;
//       return true;
//     } catch {
//       throw new UnauthorizedException('Token invalide ou expiré');
//     }
//   }

//   private extractTokenFromHeader(request: any): string | undefined {
//     const authHeader = request.headers.authorization;
//     if (!authHeader) return undefined;
//     const [type, token] = authHeader.split(' ');
//     return type === 'Bearer' ? token : undefined;
//   }
// }


// src/auth/guards/public-or-jwt.guard.ts
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../../auth/decorators/public.decorator';

@Injectable()
export class PublicOrJwtGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);

    console.log('🔐 [PublicOrJwtGuard] isPublic:', isPublic);
    console.log('🔐 [PublicOrJwtGuard] hasToken:', !!token);

    // ✅ CORRECTION: Si route publique, essayer de charger l'user mais NE PAS bloquer
    if (isPublic) {
      if (token) {
        try {
          const payload = this.jwtService.verify(token);
          request.user = payload;
          console.log('✅ [PublicOrJwtGuard] Token valide - User:', payload.sub || payload.id);
        } catch (error) {
          console.warn('⚠️ [PublicOrJwtGuard] Token invalide (ignoré pour route publique)');
          request.user = null;
        }
      } else {
        console.log('🔓 [PublicOrJwtGuard] Pas de token (mode guest)');
        request.user = null;
      }
      return true; // ✅ Toujours autoriser pour route publique
    }

    // ❌ Route protégée: token OBLIGATOIRE
    if (!token) {
      throw new UnauthorizedException('Token manquant');
    }

    try {
      const payload = this.jwtService.verify(token);
      request.user = payload;
      console.log('✅ [PublicOrJwtGuard] Accès autorisé - User:', payload.sub || payload.id);
      return true;
    } catch {
      throw new UnauthorizedException('Token invalide ou expiré');
    }
  }

  private extractTokenFromHeader(request: any): string | undefined {
    const authHeader = request.headers.authorization;
    if (!authHeader) return undefined;
    const [type, token] = authHeader.split(' ');
    return type === 'Bearer' ? token : undefined;
  }
}