import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import type { Response } from 'express';
import { join } from 'path';
import { Res } from '@nestjs/common';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getInfo() {
    return this.appService.getInfo();
  }

  @Get('viewer')
  getViewer(@Res() res: Response): void {
    res.sendFile(join(process.cwd(), 'public', 'viewer.html'));
  }
}
