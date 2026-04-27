import { Module } from '@nestjs/common';
import { AppsModule } from '../apps/apps.module';
import { FeedModule } from '../feed/feed.module';
import { ReviewsModule } from '../reviews/reviews.module';
import { StorageModule } from '../storage/storage.module';
import { PollerController } from './poller.controller';
import { PollerService } from './poller.service';

@Module({
  imports: [AppsModule, FeedModule, ReviewsModule, StorageModule],
  controllers: [PollerController],
  providers: [PollerService],
  exports: [PollerService],
})
export class PollerModule {}
