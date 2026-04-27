import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { AppsService } from './apps.service';
import { CreateAppDto } from './dto/create-app.dto';

@Controller('apps')
export class AppsController {
  constructor(private readonly appsService: AppsService) {}

  @Get()
  findAll() {
    return this.appsService.findAll();
  }

  @Get(':appId')
  findOne(@Param('appId') appId: string) {
    return this.appsService.findOne(appId);
  }

  @Post()
  @UsePipes(new ValidationPipe({ whitelist: true }))
  create(@Body() dto: CreateAppDto) {
    return this.appsService.create(dto);
  }

  @Delete(':appId')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('appId') appId: string) {
    this.appsService.remove(appId);
  }
}
