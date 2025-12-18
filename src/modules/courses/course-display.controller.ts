// src/course-display/course-display.controller.ts
import { 
  Controller, 
  Get, 
  Param, 
  Request,
  UseGuards,
} from '@nestjs/common';
import { CourseDisplayService } from './course-display.service';
import { Public } from '../auth/decorators/public.decorator';
import { PublicOrJwtGuard } from '../auth/guards/public-or-jwt.guard';

@Controller('api/course-display')
@UseGuards(PublicOrJwtGuard)
export class CourseDisplayController {
  constructor(private readonly courseDisplayService: CourseDisplayService) {}

  /**
   * GET /api/course-display/:id
   * Récupère les détails d'un cours (PUBLIC avec auth optionnelle)
   */
  @Get(':id')
  @Public()
  async getCourseDetails(@Param('id') id: string, @Request() req) {
    // ✅ Extraire l'ID compte de toutes les sources possibles
    const idCompte = req.user?.sub || req.user?.id || req.user?.id_compte || null;
    
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📖 [Controller] GET /course-display/' + id);
    console.log('📖 [Controller] req.user:', JSON.stringify(req.user, null, 2));
    console.log('📖 [Controller] Extracted idCompte:', idCompte || 'GUEST');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    return this.courseDisplayService.getCourseForDisplay(parseInt(id), idCompte);
  }

  /**
   * GET /api/course-display/:id/lessons
   * Récupère les leçons (avec vérification d'accès)
   */
  @Get(':id/lessons')
  @Public()
  async getCourseLessons(@Param('id') id: string, @Request() req) {
    const idCompte = req.user?.sub || req.user?.id || req.user?.id_compte || null;
    
    console.log('📚 [Controller] GET /course-display/' + id + '/lessons');
    console.log('📚 [Controller] User ID:', idCompte || 'GUEST');
    
    return this.courseDisplayService.getCourseLessons(parseInt(id), idCompte);
  }

  /**
   * GET /api/course-display/:id/documents
   * Récupère les documents (avec vérification d'accès)
   */
  @Get(':id/documents')
  @Public()
  async getCourseDocuments(@Param('id') id: string, @Request() req) {
    const idCompte = req.user?.sub || req.user?.id || req.user?.id_compte || null;
    
    console.log('📄 [Controller] GET /course-display/' + id + '/documents');
    console.log('📄 [Controller] User ID:', idCompte || 'GUEST');
    
    return this.courseDisplayService.getCourseDocuments(parseInt(id), idCompte);
  }
}