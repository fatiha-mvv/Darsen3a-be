import { SetMetadata } from '@nestjs/common';

/**
 * Décorateur pour spécifier les rôles autorisés sur une route
 * 
 * @example
 * @Roles('admin')
 * @Get('admin-only')
 * adminRoute() { ... }
 * 
 * @example
 * @Roles('admin', 'trainer')
 * @Get('staff-only')
 * staffRoute() { ... }
 */
export const Roles = (...roles: string[]) => SetMetadata('roles', roles);