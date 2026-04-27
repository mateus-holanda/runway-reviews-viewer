import { Test, TestingModule } from '@nestjs/testing';
import { PollerController } from './poller.controller';
import { PollerService } from './poller.service';

const mockPollerService = {
  pollAll: jest.fn(),
  pollApp: jest.fn(),
};

describe('PollerController', () => {
  let controller: PollerController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PollerController],
      providers: [{ provide: PollerService, useValue: mockPollerService }],
    }).compile();

    controller = module.get<PollerController>(PollerController);
    jest.clearAllMocks();
  });

  describe('POST /reviews/poll', () => {
    it('triggers poll for all apps and returns message', async () => {
      mockPollerService.pollAll.mockResolvedValue(undefined);
      const result = await controller.pollAll();
      expect(mockPollerService.pollAll).toHaveBeenCalledTimes(1);
      expect(result).toEqual({ message: 'Poll triggered for all apps' });
    });
  });

  describe('POST /reviews/poll/:appId', () => {
    it('triggers poll for specific app and returns message', async () => {
      mockPollerService.pollApp.mockResolvedValue(undefined);
      const result = await controller.pollOne('447188370');
      expect(mockPollerService.pollApp).toHaveBeenCalledWith('447188370');
      expect(result).toEqual({ message: 'Poll triggered for app 447188370' });
    });
  });
});
