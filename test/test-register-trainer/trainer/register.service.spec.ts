import { Test } from '@nestjs/testing';
import { TrainerService } from '../../../src/modules/users/trainer/trainer.service';
import { SupabaseService } from '../../../src/supabase/supabase.service';
import { BadRequestException } from '@nestjs/common';
import { loadJson } from '../utils/test-helpers';

describe('TrainerService - Unit', () => {
  let service: TrainerService;
  let supabaseClient: any;

  const mockClient = {
    from: jest.fn(() => ({
      insert: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn(),
    })),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        TrainerService,
        {
          provide: SupabaseService,
          useValue: { getClient: () => mockClient },
        },
      ],
    }).compile();

    service = module.get(TrainerService);
    supabaseClient = mockClient;
  });

  it('devrait rejeter si spécialité "Autre" sans texte', async () => {
    const data = loadJson<any>('register-success.json');
    data.specialitePrincipale = 'Autre';
    data.autreSpecialite = '   ';

    await expect(service.registerFormateur(data)).rejects.toThrow(
      BadRequestException
    );
  });
});