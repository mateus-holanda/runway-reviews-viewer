import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { App } from '../common/interfaces/app.interface';
import { StorageService } from '../storage/storage.service';
import { CreateAppDto } from './dto/create-app.dto';

@Injectable()
export class AppsService {
  constructor(private readonly storageService: StorageService) {}

  findAll(): App[] {
    return this.storageService.getApps();
  }

  findOne(appId: string): App {
    const app = this.storageService.findApp(appId);
    if (!app) {
      throw new NotFoundException(`App with id ${appId} not found`);
    }
    return app;
  }

  create(dto: CreateAppDto): App {
    const existing = this.storageService.findApp(dto.appId);
    if (existing) {
      throw new ConflictException(`App with id ${dto.appId} is already tracked`);
    }
    const app: App = {
      id: dto.appId,
      name: dto.name,
      addedAt: new Date().toISOString(),
    };
    this.storageService.addApp(app);
    return app;
  }

  remove(appId: string): void {
    this.findOne(appId);
    this.storageService.removeApp(appId);
  }
}
