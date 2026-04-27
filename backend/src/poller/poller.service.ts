import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { AppsService } from '../apps/apps.service';
import { FeedService } from '../feed/feed.service';
import { ReviewsService } from '../reviews/reviews.service';
import { StorageService } from '../storage/storage.service';

@Injectable()
export class PollerService {
  private readonly logger = new Logger(PollerService.name);

  constructor(
    private readonly appsService: AppsService,
    private readonly feedService: FeedService,
    private readonly reviewsService: ReviewsService,
    private readonly storageService: StorageService,
  ) {}

  @Cron(CronExpression.EVERY_30_MINUTES)
  async scheduledPoll(): Promise<void> {
    this.logger.log('Scheduled poll started');
    await this.pollAll();
  }

  async pollAll(): Promise<void> {
    const apps = this.appsService.findAll();
    await Promise.all(apps.map((app) => this.pollApp(app.id)));
  }

  async pollApp(appId: string): Promise<void> {
    this.logger.log(`Polling app ${appId}`);
    try {
      const reviews = await this.feedService.fetchReviews(appId);
      const saved = this.reviewsService.saveReviews(reviews);
      this.storageService.setLastPolledAt(appId, new Date().toISOString());
      this.logger.log(`App ${appId}: fetched ${reviews.length}, saved ${saved} new`);
    } catch (err) {
      this.logger.error(`Failed to poll app ${appId}`, err);
    }
  }
}
