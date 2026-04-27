import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import { App } from '../common/interfaces/app.interface';
import { Review } from '../common/interfaces/review.interface';
import { StorageData } from '../common/interfaces/storage.interface';

@Injectable()
export class StorageService implements OnModuleInit {
  private readonly logger = new Logger(StorageService.name);
  private readonly filePath: string;
  private data: StorageData;

  constructor(private readonly configService: ConfigService) {
    const dataDir = this.configService.get<string>('DATA_DIR', path.join(process.cwd(), 'data'));
    this.filePath = path.join(dataDir, 'storage.json');
  }

  onModuleInit(): void {
    this.ensureDataDir();
    this.data = this.load();
    this.logger.log(`Storage initialized at ${this.filePath}`);
  }

  private ensureDataDir(): void {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  private load(): StorageData {
    if (!fs.existsSync(this.filePath)) {
      this.logger.log('No existing storage found, starting with defaults');
      return this.defaultData();
    }
    try {
      const raw = fs.readFileSync(this.filePath, 'utf-8');
      return JSON.parse(raw) as StorageData;
    } catch (err) {
      this.logger.error('Failed to parse storage file, resetting to defaults', err);
      return this.defaultData();
    }
  }

  private defaultData(): StorageData {
    return {
      apps: [
        { id: '447188370', name: 'Snapchat', addedAt: new Date().toISOString() },
        { id: '544007664', name: 'YouTube', addedAt: new Date().toISOString() },
      ],
      reviews: [],
      lastPolledAt: {},
    };
  }

  private persist(): void {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      this.logger.error('Failed to persist storage', err);
    }
  }

  getApps(): App[] {
    return [...this.data.apps];
  }

  findApp(appId: string): App | undefined {
    return this.data.apps.find((a) => a.id === appId);
  }

  addApp(app: App): void {
    this.data.apps.push(app);
    this.persist();
  }

  removeApp(appId: string): void {
    this.data.apps = this.data.apps.filter((a) => a.id !== appId);
    this.data.reviews = this.data.reviews.filter((r) => r.appId !== appId);
    delete this.data.lastPolledAt[appId];
    this.persist();
  }

  getReviews(appId?: string): Review[] {
    const reviews = appId
      ? this.data.reviews.filter((r) => r.appId === appId)
      : [...this.data.reviews];
    return reviews.sort(
      (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime(),
    );
  }

  upsertReviews(reviews: Review[]): number {
    const existingIds = new Set(this.data.reviews.map((r) => r.id));
    const newReviews = reviews.filter((r) => !existingIds.has(r.id));
    this.data.reviews.push(...newReviews);
    if (newReviews.length > 0) {
      this.persist();
    }
    return newReviews.length;
  }

  setLastPolledAt(appId: string, date: string): void {
    this.data.lastPolledAt[appId] = date;
    this.persist();
  }

  getLastPolledAt(appId: string): string | undefined {
    return this.data.lastPolledAt[appId];
  }
}
