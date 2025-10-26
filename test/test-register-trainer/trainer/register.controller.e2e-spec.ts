// test/test-register-trainer/trainer/register.controller.e2e-spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { UsersController } from '../../../src/modules/users/trainer/trainer.controller';
import { TrainerService } from '../../../src/modules/users/trainer/trainer.service';
import { SupabaseService } from '../../../src/supabase/supabase.service';
import { loadJson } from '../utils/test-helpers';

describe('Register Formateur - Controller (e2e)', () => {
  let app: INestApplication;
  let mockClient: any;

  beforeAll(async () => {
    mockClient = {
      from: jest.fn().mockImplementation((table) => {
        const builder = {
          insert: jest.fn(),
          select: jest.fn(),
          eq: jest.fn(),
          single: jest.fn(),
          maybeSingle: jest.fn(),
        };

        builder.insert.mockReturnThis();
        builder.select.mockReturnThis();
        builder.eq.mockReturnThis();

        switch (table) {
          case 'compte':
            builder.insert.mockReturnValue({
              select: () => ({
                single: () => ({ data: { id_compte: 999 }, error: null }),
              }),
            });
            builder.select.mockReturnValue({
              eq: () => ({
                maybeSingle: () => ({ data: null, error: null }),
              }),
            });
            break;

          case 'specialite':
            builder.select.mockReturnValue({
              eq: () => ({
                single: () => ({
                  data: { intitule_specialite: 'Poterie' },
                  error: null,
                }),
              }),
            });
            break;

          case 'heure_meeting':
            builder.select.mockReturnValue({
              eq: () => ({
                single: () => ({
                  data: { id_heure_meeting: 5 },
                  error: null,
                }),
              }),
            });
            break;

          case 'meeting':
            builder.select.mockReturnValue({
              eq: () => ({
                eq: () => ({ data: [], error: null }),
              }),
            });
            builder.insert.mockReturnValue({ error: null });
            break;

          default:
            builder.insert.mockReturnValue({ error: null });
            break;
        }

        return builder;
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        TrainerService,
        {
          provide: SupabaseService,
          useValue: { getClient: () => mockClient },
        },
      ],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      })
    );
    await app.init();
  });

  afterAll(async () => await app.close());
  afterEach(() => jest.clearAllMocks());

  // === SUCCÈS ===
  describe('POST /api/register - Succès', () => {
    const successData = loadJson<any>('register-success.json');

    it('devrait créer un formateur avec succès', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/register')
        .send(successData)
        .expect(201);

      expect(response.body.message).toBe('Inscription réussie');
      expect(response.body.id_compte).toBe(999);
    });

    it('devrait accepter spécialité "Autre"', async () => {
      const data = {
        ...successData,
        specialitePrincipale: 'Autre',
        autreSpecialite: 'Bijoux en argent',
      };

      const response = await request(app.getHttpServer())
        .post('/api/register')
        .send(data)
        .expect(201);

      expect(response.body.id_compte).toBe(999);
    });
  });

  // === ERREURS ===
  describe('POST /api/register - Erreurs', () => {
    const invalidCases = loadJson<any[]>('register-invalid.json');

    // GÉNÈRE LES CHAÎNES TROP LONGUES ICI (pas dans JSON)
    invalidCases.forEach(testCase => {
      if (testCase.description === 'Prénom trop long') {
        testCase.data.firstName = 'A'.repeat(101);
      }
      if (testCase.description === 'Nom trop long') {
        testCase.data.lastName = 'B'.repeat(101);
      }
      if (testCase.description === 'Username trop long') {
        testCase.data.username = 'a'.repeat(51);
      }
    });

    invalidCases.forEach((testCase, i) => {
      it(`cas ${i + 1}: ${testCase.description}`, async () => {
        const response = await request(app.getHttpServer())
          .post('/api/register')
          .send(testCase.data)
          .expect(400);

        const message = Array.isArray(response.body.message)
          ? response.body.message.join(' ').toLowerCase()
          : (response.body.message || '').toLowerCase();

        const expected = (testCase.expectedError || '').toLowerCase();
        expect(message).toContain(expected);
      });
    });
  });
});