import { Injectable } from '@nestjs/common';
import { Review } from '../common/interfaces/review.interface';
import { StorageService } from '../storage/storage.service';

@Injectable()
export class ReviewsService {
  constructor(private readonly storageService: StorageService) {}

  findAll(appId?: string): Review[] {
    return this.storageService.getReviews(appId);
  }

  findRecent(hours: number = 48, appId?: string): Review[] {
    const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);
    return this.storageService
      .getReviews(appId)
      .filter((r) => new Date(r.submittedAt) >= cutoff);
  }

  saveReviews(reviews: Review[]): number {
    return this.storageService.upsertReviews(reviews);
  }
}
