import { App } from './app.interface';
import { Review } from './review.interface';

export interface StorageData {
  apps: App[];
  reviews: Review[];
  lastPolledAt: Record<string, string>;
}
