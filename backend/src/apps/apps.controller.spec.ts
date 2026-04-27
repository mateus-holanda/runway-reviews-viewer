import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { App } from '../common/interfaces/app.interface';
import { AppsController } from './apps.controller';
import { AppsService } from './apps.service';
import { CreateAppDto } from './dto/create-app.dto';

const mockApp: App = { id: '447188370', name: 'Snapchat', addedAt: '2024-01-01T00:00:00.000Z' };

const mockAppsService = {
  findAll: jest.fn(),
  findOne: jest.fn(),
  create: jest.fn(),
  remove: jest.fn(),
};

describe('AppsController', () => {
  let controller: AppsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AppsController],
      providers: [{ provide: AppsService, useValue: mockAppsService }],
    }).compile();

    controller = module.get<AppsController>(AppsController);
    jest.clearAllMocks();
  });

  describe('GET /apps', () => {
    it('returns all apps', () => {
      mockAppsService.findAll.mockReturnValue([mockApp]);
      expect(controller.findAll()).toEqual([mockApp]);
    });
  });

  describe('GET /apps/:appId', () => {
    it('returns a single app', () => {
      mockAppsService.findOne.mockReturnValue(mockApp);
      expect(controller.findOne('447188370')).toEqual(mockApp);
    });

    it('propagates NotFoundException from service', () => {
      mockAppsService.findOne.mockImplementation(() => {
        throw new NotFoundException();
      });
      expect(() => controller.findOne('999')).toThrow(NotFoundException);
    });
  });

  describe('POST /apps', () => {
    it('creates and returns new app', () => {
      const dto: CreateAppDto = { appId: '123', name: 'NewApp' };
      mockAppsService.create.mockReturnValue(mockApp);
      expect(controller.create(dto)).toEqual(mockApp);
      expect(mockAppsService.create).toHaveBeenCalledWith(dto);
    });
  });

  describe('DELETE /apps/:appId', () => {
    it('calls remove on service', () => {
      mockAppsService.remove.mockReturnValue(undefined);
      controller.remove('447188370');
      expect(mockAppsService.remove).toHaveBeenCalledWith('447188370');
    });

    it('propagates NotFoundException from service', () => {
      mockAppsService.remove.mockImplementation(() => {
        throw new NotFoundException();
      });
      expect(() => controller.remove('999')).toThrow(NotFoundException);
    });
  });
});
