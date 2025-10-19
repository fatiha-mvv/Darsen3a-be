import {
  Controller,
  Post,
  Body,
  BadRequestException,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { StudentService } from './student.service';



@Controller('api/register-student')
export class StudentController {
  constructor(private readonly studentService: StudentService) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('avatar', {
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
          return cb(
            new BadRequestException('Only image files are allowed'),
            false,
          );
        }
        cb(null, true);
      },
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB max
      },
    }),
  )
  async registerStudent(
    @Body() body: any, // Utiliser any car les données viennent de FormData
    @UploadedFile() avatar?: Express.Multer.File,
  ) {
    try {
      // Validation des champs requis
      const requiredFields = [
        'username',
        'password',
        'email',
        'firstName',
        'lastName',
        'city',
        'hoursAvailable',
        'specialty',
      ];

      for (const field of requiredFields) {
        if (!body[field]) {
          throw new BadRequestException(`${field} is required`);
        }
      }

      // Construction de l'objet formData
      const formData = {
        username: body.username,
        password: body.password,
        email: body.email,
        firstName: body.firstName,
        lastName: body.lastName,
        city: body.city,
        hoursAvailable: body.hoursAvailable,
        specialty: body.specialty,
      };

      return await this.studentService.registerStudent(formData, avatar);
    } catch (error: any) {
      console.error('Controller error:', error);
      throw new BadRequestException(error.message || 'Registration failed');
    }
  }
}