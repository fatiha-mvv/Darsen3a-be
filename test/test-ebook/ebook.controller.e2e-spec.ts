// test/test-ebook/ebook.controller.e2e-spec.ts
import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';[
  {
    "description": "Champ id_formateur manquant",
    "expectedError": "La miniature est requise",
    "data": {
      "id_specialite": "1",
      "titre_ebook": "Guide",
      "description_ebook": "Desc",
      "langue_ebook": "fr",
      "nombre_page_ebook": "85",
      "format_ebook": "pdf"
    },
    "files": {
      "ebookFile": "ebook.pdf"
    }
  },
  {
    "description": "Fichier miniature manquant",
    "expectedError": "La miniature est requise",
    "data": {
      "id_formateur": "23",
      "id_specialite": "1",
      "titre_ebook": "Guide",
      "description_ebook": "Desc",
      "langue_ebook": "fr",
      "nombre_page_ebook": "85",
      "format_ebook": "pdf"
    },
    "files": {
      "ebookFile": "ebook.pdf"
    }
  }
]
import { AppModule } from './../../src/app.module';
import * as fs from 'fs';
import * as path from 'path';
import { uploadFiles } from './utils/upload-files';
import { validateError, validateSuccess } from './utils/validate-response';

describe('EbookController (e2e)', () => {
  let app: INestApplication;
  let authToken: string;
  let createdEbookId: number;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();

    // CORRIGÉ : Utilise ton vrai endpoint de login
    const login = await request(app.getHttpServer())
      .post('/auth/login')  // CHANGE ICI SI DIFFÉRENT
      .send({ 
        email: 'fatihaASSOU@gmail.com', 
        password: '123456789' 
      });

    console.log('Login response:', login.body); // DEBUG

    if (!login.body.access_token && !login.body.token) {
      throw new Error('Login échoué - Vérifie l’endpoint et la réponse');
    }

    authToken = login.body.access_token || login.body.token;
  });

  afterAll(async () => await app.close());

  describe('POST /api/ebooks - Création', () => {
    const successData = JSON.parse(
      fs.readFileSync(path.join(__dirname, 'data/ebook-create-success.json'), 'utf-8')
    );
    const invalidCases = JSON.parse(
      fs.readFileSync(path.join(__dirname, 'data/ebook-create-invalid.json'), 'utf-8')
    );

   // test/test-ebook/ebook.controller.e2e-spec.ts
it('devrait créer un eBook avec succès', async () => {
  const req = request(app.getHttpServer())
    .post('/api/ebooks')
    .set('Authorization', `Bearer ${authToken}`);

  // FIELD D'ABORD
  Object.entries(successData.data).forEach(([key, value]) => {
    req.field(key, String(value)); // String() pour éviter les types
  });

  // PUIS ATTACH
  uploadFiles(req, successData.files);

  const res = await req;

  validateSuccess(res, 201);
  createdEbookId = res.body.data.id_ebook;
  expect(createdEbookId).toBeGreaterThan(0);
});

    invalidCases.forEach((test: any) => {
      it(test.description, async () => {
        const req = request(app.getHttpServer())
          .post('/api/ebooks')  // CORRIGÉ
          .set('Authorization', `Bearer ${authToken}`)
          .field(test.data);

        if (test.files) uploadFiles(req, test.files);
        const res = await req;

        validateError(res, test.expectedError);
      });
    });
  });

  // test/test-ebook/ebook.controller.e2e-spec.ts
describe('PUT /api/ebooks/:id - Modification', () => {
  const successData = JSON.parse(
    fs.readFileSync(path.join(__dirname, 'data/ebook-update-success.json'), 'utf-8')
  );

  it('devrait modifier un eBook sans fichiers', async () => {
    expect(createdEbookId).toBeDefined();

    const req = request(app.getHttpServer())
      .put(`/api/ebooks/${createdEbookId}`)
      .set('Authorization', `Bearer ${authToken}`);

    Object.entries(successData.data).forEach(([k, v]) => req.field(k, String(v)));

    const res = await req;
    validateSuccess(res, 200);
  });

});
});