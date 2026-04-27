import { Injectable, Logger } from '@nestjs/common';
import * as https from 'https';
import * as http from 'http';
import { Review } from '../common/interfaces/review.interface';

interface RssEntry {
  'im:rating'?: { label: string };
  id?: { label: string };
  title?: { label: string };
  content?: { label: string };
  author?: { name?: { label: string } };
  updated?: { label: string };
}

interface RssFeed {
  feed?: {
    entry?: RssEntry | RssEntry[];
  };
}

@Injectable()
export class FeedService {
  private readonly logger = new Logger(FeedService.name);
  private readonly PAGES_TO_FETCH = 5;
  private readonly BASE_URL =
    'https://itunes.apple.com/us/rss/customerreviews/id={appId}/sortBy=mostRecent/page={page}/json';

  async fetchReviews(appId: string): Promise<Review[]> {
    const allReviews: Review[] = [];

    for (let page = 1; page <= this.PAGES_TO_FETCH; page++) {
      const url = this.BASE_URL.replace('{appId}', appId).replace('{page}', String(page));
      try {
        const feed = await this.fetchJson(url);
        const entries = this.extractEntries(feed);
        if (entries.length === 0) break;
        const reviews = entries.map((entry) => this.parseEntry(entry, appId));
        allReviews.push(...reviews);
      } catch (err) {
        this.logger.warn(`Failed to fetch page ${page} for app ${appId}: ${err.message}`);
        break;
      }
    }

    return allReviews;
  }

  private fetchJson(url: string): Promise<RssFeed> {
    return new Promise((resolve, reject) => {
      const protocol = url.startsWith('https') ? https : http;
      protocol
        .get(url, { headers: { 'User-Agent': 'runway-reviews-service/1.0' } }, (res) => {
          if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
            this.fetchJson(res.headers.location).then(resolve).catch(reject);
            return;
          }
          if (res.statusCode !== 200) {
            reject(new Error(`HTTP ${res.statusCode} for ${url}`));
            return;
          }
          let body = '';
          res.setEncoding('utf-8');
          res.on('data', (chunk) => (body += chunk));
          res.on('end', () => {
            try {
              resolve(JSON.parse(body));
            } catch (e) {
              reject(new Error(`Failed to parse JSON: ${e.message}`));
            }
          });
        })
        .on('error', reject);
    });
  }

  private extractEntries(feed: RssFeed): RssEntry[] {
    const entry = feed?.feed?.entry;
    if (!entry) return [];
    const entries = Array.isArray(entry) ? entry : [entry];
    return entries.filter((e) => e['im:rating'] !== undefined);
  }

  private parseEntry(entry: RssEntry, appId: string): Review {
    return {
      id: entry.id?.label ?? '',
      appId,
      author: entry.author?.name?.label ?? 'Anonymous',
      rating: parseInt(entry['im:rating']?.label ?? '0', 10),
      title: entry.title?.label ?? '',
      content: entry.content?.label ?? '',
      submittedAt: entry.updated?.label ?? new Date().toISOString(),
      fetchedAt: new Date().toISOString(),
    };
  }
}
