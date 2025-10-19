import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { StudentService } from './student.service';
import { SupabaseService } from '../../../supabase/supabase.service';
import * as bcrypt from 'bcrypt';

// Mock bcrypt
jest.mock('bcrypt');

describe('StudentService - Unit Tests', () => {
  let service: StudentService;
  let supabaseService: SupabaseService;
  
  const mockSupabaseClient = {
    from: jest.fn(),
    storage: {
      from: jest.fn(),
    },
  };

  const mockFormData = {
    username: 'testuser',
    password: 'password123',
    email: 'test@example.com',
    firstName: 'Ahmed',
    lastName: 'Benali',
    city: 'Casablanca',
    hoursAvailable: '4',
    specialty: 'Pottery and Ceramics',
  };

  const mockAvatarFile: Express.Multer.File = {
    fieldname: 'avatar',
    originalname: 'test-avatar.jpg',
    encoding: '7bit',
    mimetype: 'image/jpeg',
    size: 1024,
    buffer: Buffer.from('fake-image-data'),
    stream: null as any,
    destination: '',
    filename: '',
    path: '',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StudentService,
        {
          provide: SupabaseService,
          useValue: {
            getClient: jest.fn().mockReturnValue(mockSupabaseClient),
          },
        },
      ],
    }).compile();

    service = module.get<StudentService>(StudentService);
    supabaseService = module.get<SupabaseService>(SupabaseService);

    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Service Initialization', () => {
    it('should be defined', () => {
      expect(service).toBeDefined();
    });

    it('should have registerStudent method', () => {
      expect(service.registerStudent).toBeDefined();
      expect(typeof service.registerStudent).toBe('function');
    });

    it('should have deleteAvatar method', () => {
      expect(service.deleteAvatar).toBeDefined();
      expect(typeof service.deleteAvatar).toBe('function');
    });
  });

  describe('registerStudent - Success Cases', () => {
    beforeEach(() => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword123');
    });

    it('should successfully register a student without avatar', async () => {
      // Mock: Email n'existe pas
      mockSupabaseClient.from.mockReturnValueOnce({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: null, error: null }),
      });

      // Mock: Username n'existe pas
      mockSupabaseClient.from.mockReturnValueOnce({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: null, error: null }),
      });

      // Mock: Insert compte réussi
      mockSupabaseClient.from.mockReturnValueOnce({
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: { id_compte: 123 },
          error: null,
        }),
      });

      // Mock: Insert student réussi
      mockSupabaseClient.from.mockReturnValueOnce({
        insert: jest.fn().mockResolvedValue({ data: null, error: null }),
      });

      const result = await service.registerStudent(mockFormData);

      expect(result).toEqual({
        message: 'Registration successful',
        id_compte: 123,
      });
      expect(bcrypt.hash).toHaveBeenCalledWith('password123', 10);
      expect(bcrypt.hash).toHaveBeenCalledTimes(1);
    });

    it('should successfully register a student with avatar', async () => {
      // Mock: Email n'existe pas
      mockSupabaseClient.from.mockReturnValueOnce({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: null, error: null }),
      });

      // Mock: Username n'existe pas
      mockSupabaseClient.from.mockReturnValueOnce({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: null, error: null }),
      });

      // Mock: Avatar upload réussi
      const mockUpload = jest.fn().mockResolvedValue({
        data: { path: 'student-123.jpg' },
        error: null,
      });
      const mockGetPublicUrl = jest.fn().mockReturnValue({
        data: { publicUrl: 'https://example.com/avatars/student-123.jpg' },
      });

      mockSupabaseClient.storage.from.mockReturnValue({
        upload: mockUpload,
        getPublicUrl: mockGetPublicUrl,
      });

      // Mock: Insert compte réussi
      mockSupabaseClient.from.mockReturnValueOnce({
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: { id_compte: 456 },
          error: null,
        }),
      });

      // Mock: Insert student réussi
      mockSupabaseClient.from.mockReturnValueOnce({
        insert: jest.fn().mockResolvedValue({ data: null, error: null }),
      });

      const result = await service.registerStudent(mockFormData, mockAvatarFile);

      expect(result).toEqual({
        message: 'Registration successful',
        id_compte: 456,
      });
      expect(mockUpload).toHaveBeenCalledWith(
        expect.stringContaining('student-'),
        mockAvatarFile.buffer,
        {
          contentType: 'image/jpeg',
          upsert: false,
        },
      );
      expect(mockGetPublicUrl).toHaveBeenCalled();
    });

    it('should hash password with correct salt rounds', async () => {
      mockSupabaseClient.from.mockReturnValueOnce({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: null, error: null }),
      });

      mockSupabaseClient.from.mockReturnValueOnce({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: null, error: null }),
      });

      mockSupabaseClient.from.mockReturnValueOnce({
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: { id_compte: 789 },
          error: null,
        }),
      });

      mockSupabaseClient.from.mockReturnValueOnce({
        insert: jest.fn().mockResolvedValue({ data: null, error: null }),
      });

      await service.registerStudent(mockFormData);

      expect(bcrypt.hash).toHaveBeenCalledWith(mockFormData.password, 10);
    });
  });

  describe('registerStudent - Validation Errors', () => {
    it('should throw BadRequestException when email already exists', async () => {
      // Mock: Email existe déjà
      mockSupabaseClient.from.mockReturnValueOnce({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: { id_compte: 999 },
          error: null,
        }),
      });

      await expect(service.registerStudent(mockFormData)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.registerStudent(mockFormData)).rejects.toThrow(
        'Email already exists',
      );
    });

    it('should throw BadRequestException when username already exists', async () => {
      // Mock: Email n'existe pas
      mockSupabaseClient.from.mockReturnValueOnce({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: null, error: null }),
      });

      // Mock: Username existe déjà
      mockSupabaseClient.from.mockReturnValueOnce({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: { id_compte: 888 },
          error: null,
        }),
      });

      await expect(service.registerStudent(mockFormData)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.registerStudent(mockFormData)).rejects.toThrow(
        'Username already exists',
      );
    });

    it('should check email before username', async () => {
      const emailCheck = jest.fn().mockResolvedValue({
        data: { id_compte: 999 },
        error: null,
      });

      mockSupabaseClient.from.mockReturnValueOnce({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: emailCheck,
      });

      try {
        await service.registerStudent(mockFormData);
      } catch (e) {
        // Expected error
      }

      expect(emailCheck).toHaveBeenCalled();
    });
  });

  describe('registerStudent - Avatar Upload Errors', () => {
    beforeEach(() => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword123');

      // Mock: Email et username n'existent pas
      mockSupabaseClient.from.mockReturnValueOnce({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: null, error: null }),
      });

      mockSupabaseClient.from.mockReturnValueOnce({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: null, error: null }),
      });
    });

    it('should throw BadRequestException when avatar upload fails', async () => {
      // Mock: Upload échoue
      mockSupabaseClient.storage.from.mockReturnValue({
        upload: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Storage error' },
        }),
      });

      await expect(
        service.registerStudent(mockFormData, mockAvatarFile),
      ).rejects.toThrow(BadRequestException);
      
      await expect(
        service.registerStudent(mockFormData, mockAvatarFile),
      ).rejects.toThrow('Avatar upload failed');
    });

    it('should include error message from storage in exception', async () => {
      mockSupabaseClient.storage.from.mockReturnValue({
        upload: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'File size too large' },
        }),
      });

      await expect(
        service.registerStudent(mockFormData, mockAvatarFile),
      ).rejects.toThrow('File size too large');
    });
  });

  describe('registerStudent - Database Errors', () => {
    beforeEach(() => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword123');

      mockSupabaseClient.from.mockReturnValueOnce({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: null, error: null }),
      });

      mockSupabaseClient.from.mockReturnValueOnce({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: null, error: null }),
      });
    });

    it('should throw BadRequestException when compte creation fails', async () => {
      // Mock: Insert compte échoue
      mockSupabaseClient.from.mockReturnValueOnce({
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Unique constraint violation' },
        }),
      });

      await expect(service.registerStudent(mockFormData)).rejects.toThrow(
        BadRequestException,
      );
      
      await expect(service.registerStudent(mockFormData)).rejects.toThrow(
        'Account creation failed',
      );
    });

    it('should throw BadRequestException when student creation fails', async () => {
      // Mock: Insert compte réussi
      mockSupabaseClient.from.mockReturnValueOnce({
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: { id_compte: 789 },
          error: null,
        }),
      });

      // Mock: Insert student échoue
      mockSupabaseClient.from.mockReturnValueOnce({
        insert: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Foreign key constraint failed' },
        }),
      });

      // Mock: Delete compte (rollback)
      mockSupabaseClient.from.mockReturnValueOnce({
        delete: jest.fn().mockReturnThis(),
        eq: jest.fn().mockResolvedValue({ data: null, error: null }),
      });

      await expect(service.registerStudent(mockFormData)).rejects.toThrow(
        BadRequestException,
      );
      
      await expect(service.registerStudent(mockFormData)).rejects.toThrow(
        'Student profile creation failed',
      );
    });
  });

  describe('registerStudent - Rollback Mechanism', () => {
    beforeEach(() => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword123');

      mockSupabaseClient.from.mockReturnValueOnce({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: null, error: null }),
      });

      mockSupabaseClient.from.mockReturnValueOnce({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: null, error: null }),
      });
    });

    it('should rollback compte when student creation fails', async () => {
      const mockDelete = jest.fn().mockResolvedValue({ data: null, error: null });

      // Mock: Insert compte réussi
      mockSupabaseClient.from.mockReturnValueOnce({
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: { id_compte: 123 },
          error: null,
        }),
      });

      // Mock: Insert student échoue
      mockSupabaseClient.from.mockReturnValueOnce({
        insert: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Student creation failed' },
        }),
      });

      // Mock: Delete compte
      mockSupabaseClient.from.mockReturnValueOnce({
        delete: jest.fn().mockReturnThis(),
        eq: mockDelete,
      });

      try {
        await service.registerStudent(mockFormData);
      } catch (e) {
        // Expected error
      }

      expect(mockDelete).toHaveBeenCalledWith('id_compte', 123);
    });

    it('should rollback avatar when student creation fails', async () => {
      const mockRemove = jest.fn().mockResolvedValue({ data: null, error: null });
      const avatarUrl = 'https://example.com/avatars/student-123.jpg';

      // Mock: Avatar upload réussi
      mockSupabaseClient.storage.from.mockReturnValue({
        upload: jest.fn().mockResolvedValue({
          data: { path: 'student-123.jpg' },
          error: null,
        }),
        getPublicUrl: jest.fn().mockReturnValue({
          data: { publicUrl: avatarUrl },
        }),
        remove: mockRemove,
      });

      // Mock: Insert compte réussi
      mockSupabaseClient.from.mockReturnValueOnce({
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: { id_compte: 456 },
          error: null,
        }),
      });

      // Mock: Insert student échoue
      mockSupabaseClient.from.mockReturnValueOnce({
        insert: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Student creation failed' },
        }),
      });

      // Mock: Delete compte
      mockSupabaseClient.from.mockReturnValueOnce({
        delete: jest.fn().mockReturnThis(),
        eq: jest.fn().mockResolvedValue({ data: null, error: null }),
      });

      try {
        await service.registerStudent(mockFormData, mockAvatarFile);
      } catch (e) {
        // Expected error
      }

      expect(mockRemove).toHaveBeenCalledWith(['student-123.jpg']);
    });

    it('should not delete avatar if no avatar was uploaded', async () => {
      const mockRemove = jest.fn();

      mockSupabaseClient.storage.from.mockReturnValue({
        remove: mockRemove,
      });

      // Mock: Insert compte réussi
      mockSupabaseClient.from.mockReturnValueOnce({
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: { id_compte: 789 },
          error: null,
        }),
      });

      // Mock: Insert student échoue
      mockSupabaseClient.from.mockReturnValueOnce({
        insert: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Student creation failed' },
        }),
      });

      // Mock: Delete compte
      mockSupabaseClient.from.mockReturnValueOnce({
        delete: jest.fn().mockReturnThis(),
        eq: jest.fn().mockResolvedValue({ data: null, error: null }),
      });

      try {
        await service.registerStudent(mockFormData); // Sans avatar
      } catch (e) {
        // Expected error
      }

      expect(mockRemove).not.toHaveBeenCalled();
    });
  });

  describe('deleteAvatar', () => {
    it('should delete avatar from storage', async () => {
      const avatarUrl = 'https://example.com/avatars/test-avatar.jpg';
      const mockRemove = jest.fn().mockResolvedValue({ data: null, error: null });

      mockSupabaseClient.storage.from.mockReturnValue({
        remove: mockRemove,
      });

      await service.deleteAvatar(avatarUrl);

      expect(mockSupabaseClient.storage.from).toHaveBeenCalledWith('avatars');
      expect(mockRemove).toHaveBeenCalledWith(['test-avatar.jpg']);
    });

    it('should extract filename correctly from full URL', async () => {
      const avatarUrl = 'https://supabase.co/storage/v1/object/public/avatars/student-12345.png';
      const mockRemove = jest.fn().mockResolvedValue({ data: null, error: null });

      mockSupabaseClient.storage.from.mockReturnValue({
        remove: mockRemove,
      });

      await service.deleteAvatar(avatarUrl);

      expect(mockRemove).toHaveBeenCalledWith(['student-12345.png']);
    });

    it('should do nothing if avatarUrl is empty string', async () => {
      const mockRemove = jest.fn();
      mockSupabaseClient.storage.from.mockReturnValue({
        remove: mockRemove,
      });

      await service.deleteAvatar('');

      expect(mockRemove).not.toHaveBeenCalled();
    });

    it('should do nothing if avatarUrl is null', async () => {
      const mockRemove = jest.fn();
      mockSupabaseClient.storage.from.mockReturnValue({
        remove: mockRemove,
      });

      await service.deleteAvatar(null as any);

      expect(mockRemove).not.toHaveBeenCalled();
    });

    it('should do nothing if avatarUrl is undefined', async () => {
      const mockRemove = jest.fn();
      mockSupabaseClient.storage.from.mockReturnValue({
        remove: mockRemove,
      });

      await service.deleteAvatar(undefined as any);

      expect(mockRemove).not.toHaveBeenCalled();
    });
  });
});