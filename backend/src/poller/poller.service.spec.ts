import { Test, TestingModule } from '@nestjs/testing';
import { AppsService } from '../apps/apps.service';
import { FeedService } from '../feed/feed.service';
import { ReviewsService } from '../reviews/reviews.service';
import { StorageService } from '../storage/storage.service';
import { PollerService } from './poller.service';

const mockAppsService = { findAll: jest.fn() };
const mockFeedService = { fetchReviews: jest.fn() };
const mockReviewsService = { saveReviews: jest.fn() };
const mockStorageService = { setLastPolledAt: jest.fn() };

describe('PollerService', () => {
  let service: PollerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PollerService,
        { provide: AppsService, useValue: mockAppsService },
        { provide: FeedService, useValue: mockFeedService },
        { provide: ReviewsService, useValue: mockReviewsService },
        { provide: StorageService, useValue: mockStorageService },
      ],
    }).compile();

    service = module.get<PollerService>(PollerService);
    jest.clearAllMocks();
  });

  describe('pollApp', () => {
    it('fetches, saves reviews, and updates lastPolledAt', async () => {
      const reviews = [{ id: '1', appId: 'app1' }] as any;
      mockFeedService.fetchReviews.mockResolvedValue(reviews);
      mockReviewsService.saveReviews.mockReturnValue(1);

      await service.pollApp('app1');

      expect(mockFeedService.fetchReviews).toHaveBeenCalledWith('app1');
      expect(mockReviewsService.saveReviews).toHaveBeenCalledWith(reviews);
      expect(mockStorageService.setLastPolledAt).toHaveBeenCalledWith(
        'app1',
        expect.any(String),
      );
    });

    it('does not throw when feed service fails', async () => {
      mockFeedService.fetchReviews.mockRejectedValue(new Error('Network error'));
      await expect(service.pollApp('app1')).resolves.toBeUndefined();
    });
  });

  describe('pollAll', () => {
    it('polls all apps returned by AppsService', async () => {
      mockAppsService.findAll.mockReturnValue([
        { id: 'app1', name: 'App One' },
        { id: 'app2', name: 'App Two' },
      ]);
      mockFeedService.fetchReviews.mockResolvedValue([]);
      mockReviewsService.saveReviews.mockReturnValue(0);

      await service.pollAll();

      expect(mockFeedService.fetchReviews).toHaveBeenCalledTimes(2);
      expect(mockFeedService.fetchReviews).toHaveBeenCalledWith('app1');
      expect(mockFeedService.fetchReviews).toHaveBeenCalledWith('app2');
    });

    it('polls no apps when list is empty', async () => {
      mockAppsService.findAll.mockReturnValue([]);
      await service.pollAll();
      expect(mockFeedService.fetchReviews).not.toHaveBeenCalled();
    });
  });
});
