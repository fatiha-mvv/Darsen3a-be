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

interface StudentFormData {
  username: string;
  password: string;
  email: string;
  firstName: string;
  lastName: string;
  city: string;
  hoursAvailable: string;
  specialty: string;
}

@Controller('api/register-student')
export class StudentController {
  constructor(private readonly studentService: StudentService) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('avatar', {
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
          return cb(new BadRequestException('Only image files are allowed'), false);
        }
        cb(null, true);
      },
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB max
      },
    }),
  )
  async registerStudent(
    @Body() formData: StudentFormData,
    @UploadedFile() avatar?: Express.Multer.File,
  ) {
    try {
      return await this.studentService.registerStudent(formData, avatar);
    } catch (error: any) {
      throw new BadRequestException(error.message);
    }
  }
}