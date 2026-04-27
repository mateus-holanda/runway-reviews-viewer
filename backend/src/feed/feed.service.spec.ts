import { Test, TestingModule } from '@nestjs/testing';
import * as https from 'https';
import { EventEmitter } from 'events';
import { FeedService } from './feed.service';

function makeMockResponse(body: string, statusCode = 200) {
  const res = new EventEmitter() as any;
  res.statusCode = statusCode;
  res.headers = {};
  res.setEncoding = jest.fn();
  process.nextTick(() => {
    res.emit('data', body);
    res.emit('end');
  });
  return res;
}

describe('FeedService', () => {
  let service: FeedService;
  let httpsGetSpy: jest.SpyInstance;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FeedService],
    }).compile();

    service = module.get<FeedService>(FeedService);
    httpsGetSpy = jest.spyOn(https, 'get');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('fetchReviews', () => {
    it('returns parsed reviews from feed', async () => {
      const feedPayload = {
        feed: {
          entry: [
            {
              'im:rating': { label: '5' },
              id: { label: '111' },
              title: { label: 'Amazing' },
              content: { label: 'Best app ever' },
              author: { name: { label: 'Alice' } },
              updated: { label: '2024-01-15T10:00:00-07:00' },
            },
          ],
        },
      };

      const mockReq = { on: jest.fn() };

      httpsGetSpy.mockImplementation((_url, _opts, cb) => {
        cb(makeMockResponse(JSON.stringify(feedPayload)));
        return mockReq;
      });

      const reviews = await service.fetchReviews('447188370');

      expect(reviews.length).toBeGreaterThanOrEqual(1);
      expect(reviews[0]).toMatchObject({
        id: '111',
        appId: '447188370',
        author: 'Alice',
        rating: 5,
        title: 'Amazing',
        content: 'Best app ever',
      });
    });

    it('returns empty array when feed has no entries', async () => {
      const feedPayload = { feed: {} };
      const mockReq = { on: jest.fn() };

      httpsGetSpy.mockImplementation((_url, _opts, cb) => {
        cb(makeMockResponse(JSON.stringify(feedPayload)));
        return mockReq;
      });

      const reviews = await service.fetchReviews('447188370');
      expect(reviews).toEqual([]);
    });

    it('handles single entry (not array) from feed', async () => {
      const feedPayload = {
        feed: {
          entry: {
            'im:rating': { label: '3' },
            id: { label: '222' },
            title: { label: 'OK' },
            content: { label: 'Decent' },
            author: { name: { label: 'Bob' } },
            updated: { label: '2024-01-10T08:00:00-07:00' },
          },
        },
      };

      const mockReq = { on: jest.fn() };
      httpsGetSpy.mockImplementation((_url, _opts, cb) => {
        cb(makeMockResponse(JSON.stringify(feedPayload)));
        return mockReq;
      });

      const reviews = await service.fetchReviews('123');
      expect(reviews).toHaveLength(1);
      expect(reviews[0].rating).toBe(3);
    });

    it('handles HTTP errors gracefully and returns empty array', async () => {
      const mockReq = { on: jest.fn() };
      httpsGetSpy.mockImplementation((_url, _opts, cb) => {
        cb(makeMockResponse('Not Found', 404));
        return mockReq;
      });

      const reviews = await service.fetchReviews('bad-id');
      expect(reviews).toEqual([]);
    });

    it('filters out entries without im:rating (e.g. app metadata entries)', async () => {
      const feedPayload = {
        feed: {
          entry: [
            { id: { label: 'meta' }, title: { label: 'App Name' } },
            {
              'im:rating': { label: '4' },
              id: { label: '333' },
              title: { label: 'Good' },
              content: { label: 'Works well' },
              author: { name: { label: 'Carol' } },
              updated: { label: '2024-01-12T12:00:00-07:00' },
            },
          ],
        },
      };

      const mockReq = { on: jest.fn() };
      httpsGetSpy.mockImplementation((_url, _opts, cb) => {
        cb(makeMockResponse(JSON.stringify(feedPayload)));
        return mockReq;
      });

      const reviews = await service.fetchReviews('456');
      expect(reviews).toHaveLength(1);
      expect(reviews[0].id).toBe('333');
    });
  });
});
