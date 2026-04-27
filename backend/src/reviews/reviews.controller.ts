import { Controller, Get, Query } from '@nestjs/common';
import { ReviewsService } from './reviews.service';

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get()
  findAll(@Query('appId') appId?: string) {
    return this.reviewsService.findAll(appId);
  }

  @Get('recent')
  findRecent(@Query('appId') appId?: string, @Query('hours') hours?: string) {
    const hoursNum = hours ? parseInt(hours, 10) : 48;
    return this.reviewsService.findRecent(hoursNum, appId);
  }
}
