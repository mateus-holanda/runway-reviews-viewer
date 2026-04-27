import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { App } from '../common/interfaces/app.interface';
import { StorageService } from '../storage/storage.service';
import { AppsService } from './apps.service';
import { CreateAppDto } from './dto/create-app.dto';

const mockApp: App = { id: '123', name: 'TestApp', addedAt: '2024-01-01T00:00:00.000Z' };

const mockStorageService = {
  getApps: jest.fn(),
  findApp: jest.fn(),
  addApp: jest.fn(),
  removeApp: jest.fn(),
};

describe('AppsService', () => {
  let service: AppsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AppsService,
        { provide: StorageService, useValue: mockStorageService },
      ],
    }).compile();

    service = module.get<AppsService>(AppsService);
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('returns all apps from storage', () => {
      mockStorageService.getApps.mockReturnValue([mockApp]);
      const result = service.findAll();
      expect(result).toEqual([mockApp]);
      expect(mockStorageService.getApps).toHaveBeenCalledTimes(1);
    });

    it('returns empty array when no apps', () => {
      mockStorageService.getApps.mockReturnValue([]);
      expect(service.findAll()).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('returns the app when found', () => {
      mockStorageService.findApp.mockReturnValue(mockApp);
      expect(service.findOne('123')).toEqual(mockApp);
    });

    it('throws NotFoundException when app not found', () => {
      mockStorageService.findApp.mockReturnValue(undefined);
      expect(() => service.findOne('999')).toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    const dto: CreateAppDto = { appId: '456', name: 'NewApp' };

    it('creates and returns the new app', () => {
      mockStorageService.findApp.mockReturnValue(undefined);
      const result = service.create(dto);
      expect(result).toMatchObject({ id: '456', name: 'NewApp' });
      expect(mockStorageService.addApp).toHaveBeenCalledWith(
        expect.objectContaining({ id: '456', name: 'NewApp' }),
      );
    });

    it('throws ConflictException when app already exists', () => {
      mockStorageService.findApp.mockReturnValue(mockApp);
      expect(() => service.create({ appId: '123', name: 'Dup' })).toThrow(ConflictException);
    });
  });

  describe('remove', () => {
    it('removes an existing app', () => {
      mockStorageService.findApp.mockReturnValue(mockApp);
      service.remove('123');
      expect(mockStorageService.removeApp).toHaveBeenCalledWith('123');
    });

    it('throws NotFoundException for non-existent app', () => {
      mockStorageService.findApp.mockReturnValue(undefined);
      expect(() => service.remove('999')).toThrow(NotFoundException);
    });
  });
});
