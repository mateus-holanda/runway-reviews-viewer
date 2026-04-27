import { Test, TestingModule } from '@nestjs/testing';
import { Review } from '../common/interfaces/review.interface';
import { StorageService } from '../storage/storage.service';
import { ReviewsService } from './reviews.service';

const now = new Date();
const recent = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
const old = new Date(now.getTime() - 72 * 60 * 60 * 1000).toISOString();

const mockReviews: Review[] = [
  {
    id: '1',
    appId: 'app1',
    author: 'Alice',
    rating: 5,
    title: 'Great',
    content: 'Love it',
    submittedAt: recent,
    fetchedAt: now.toISOString(),
  },
  {
    id: '2',
    appId: 'app1',
    author: 'Bob',
    rating: 1,
    title: 'Bad',
    content: 'Hates it',
    submittedAt: old,
    fetchedAt: now.toISOString(),
  },
];

const mockStorageService = {
  getReviews: jest.fn(),
  upsertReviews: jest.fn(),
};

describe('ReviewsService', () => {
  let service: ReviewsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReviewsService,
        { provide: StorageService, useValue: mockStorageService },
      ],
    }).compile();

    service = module.get<ReviewsService>(ReviewsService);
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('returns all reviews without filter', () => {
      mockStorageService.getReviews.mockReturnValue(mockReviews);
      const result = service.findAll();
      expect(result).toEqual(mockReviews);
      expect(mockStorageService.getReviews).toHaveBeenCalledWith(undefined);
    });

    it('filters by appId when provided', () => {
      mockStorageService.getReviews.mockReturnValue(mockReviews);
      service.findAll('app1');
      expect(mockStorageService.getReviews).toHaveBeenCalledWith('app1');
    });
  });

  describe('findRecent', () => {
    it('returns only reviews within the time window', () => {
      mockStorageService.getReviews.mockReturnValue(mockReviews);
      const result = service.findRecent(48);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('1');
    });

    it('uses 48 hours as default window', () => {
      mockStorageService.getReviews.mockReturnValue([]);
      service.findRecent();
      expect(mockStorageService.getReviews).toHaveBeenCalled();
    });

    it('filters by appId and time window', () => {
      mockStorageService.getReviews.mockReturnValue(mockReviews);
      service.findRecent(48, 'app1');
      expect(mockStorageService.getReviews).toHaveBeenCalledWith('app1');
    });

    it('returns empty when no reviews in window', () => {
      mockStorageService.getReviews.mockReturnValue([mockReviews[1]]);
      const result = service.findRecent(48);
      expect(result).toHaveLength(0);
    });
  });

  describe('saveReviews', () => {
    it('delegates to storage and returns count', () => {
      mockStorageService.upsertReviews.mockReturnValue(2);
      const result = service.saveReviews(mockReviews);
      expect(result).toBe(2);
      expect(mockStorageService.upsertReviews).toHaveBeenCalledWith(mockReviews);
    });
  });
});
