// import { Controller, Post, Body, BadRequestException, VersioningType } from '@nestjs/common';
// import { TrainerService } from './trainer.service';

// interface FormData {
//   email: string;
//   firstName: string;
//   lastName: string;
//   username: string;
//   password: string;
//   ville: string;
//   specialitePrincipale: string;
//   autreSpecialite: string;
//   autresSpecialites: string[];
//   anneesExperience: number;
//   biographie: string;
//   typeFormateur: string;
//   facebook: string;
//   instagram: string;
//   jourMeeting: string;
//   heureMeeting: string;
//   typeMeeting: string;
// }

// @Controller('api/register')
// export class UsersController {
//   constructor(private readonly usersService: TrainerService) {}

//   @Post()
//   async register(@Body() formData: FormData) {
//     try {
//       return await this.usersService.registerFormateur(formData);
//     } catch (error: any) {
//       throw new BadRequestException(error.message);
//     }
//   }
// }



//----------------------------> apres ajout de dto
import { Controller, Post, Body } from '@nestjs/common';
import { TrainerService } from './trainer.service';
import { RegisterTrainerDto } from './dto/register-trainer.dto';

@Controller('api/register')
export class UsersController {
  constructor(private readonly usersService: TrainerService) {}

  @Post()
  async register(@Body() formData: RegisterTrainerDto) {
    return await this.usersService.registerFormateur(formData);
  }
}