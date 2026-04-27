import { Test, TestingModule } from '@nestjs/testing';
import { Review } from '../common/interfaces/review.interface';
import { ReviewsController } from './reviews.controller';
import { ReviewsService } from './reviews.service';

const mockReviews: Review[] = [
  {
    id: '1',
    appId: 'app1',
    author: 'Alice',
    rating: 5,
    title: 'Great',
    content: 'Love it',
    submittedAt: new Date().toISOString(),
    fetchedAt: new Date().toISOString(),
  },
];

const mockReviewsService = {
  findAll: jest.fn(),
  findRecent: jest.fn(),
};

describe('ReviewsController', () => {
  let controller: ReviewsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ReviewsController],
      providers: [{ provide: ReviewsService, useValue: mockReviewsService }],
    }).compile();

    controller = module.get<ReviewsController>(ReviewsController);
    jest.clearAllMocks();
  });

  describe('GET /reviews', () => {
    it('returns all reviews without appId filter', () => {
      mockReviewsService.findAll.mockReturnValue(mockReviews);
      const result = controller.findAll();
      expect(result).toEqual(mockReviews);
      expect(mockReviewsService.findAll).toHaveBeenCalledWith(undefined);
    });

    it('returns reviews filtered by appId', () => {
      mockReviewsService.findAll.mockReturnValue(mockReviews);
      controller.findAll('app1');
      expect(mockReviewsService.findAll).toHaveBeenCalledWith('app1');
    });
  });

  describe('GET /reviews/recent', () => {
    it('returns recent reviews with default 48-hour window', () => {
      mockReviewsService.findRecent.mockReturnValue(mockReviews);
      const result = controller.findRecent();
      expect(result).toEqual(mockReviews);
      expect(mockReviewsService.findRecent).toHaveBeenCalledWith(48, undefined);
    });

    it('passes custom hours to service', () => {
      mockReviewsService.findRecent.mockReturnValue(mockReviews);
      controller.findRecent(undefined, '72');
      expect(mockReviewsService.findRecent).toHaveBeenCalledWith(72, undefined);
    });

    it('filters by appId and hours', () => {
      mockReviewsService.findRecent.mockReturnValue([]);
      controller.findRecent('app1', '24');
      expect(mockReviewsService.findRecent).toHaveBeenCalledWith(24, 'app1');
    });
  });
});
