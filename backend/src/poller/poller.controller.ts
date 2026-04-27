import { Controller, Param, Post } from '@nestjs/common';
import { PollerService } from './poller.service';

@Controller('reviews')
export class PollerController {
  constructor(private readonly pollerService: PollerService) {}

  @Post('poll')
  async pollAll() {
    await this.pollerService.pollAll();
    return { message: 'Poll triggered for all apps' };
  }

  @Post('poll/:appId')
  async pollOne(@Param('appId') appId: string) {
    await this.pollerService.pollApp(appId);
    return { message: `Poll triggered for app ${appId}` };
  }
}
