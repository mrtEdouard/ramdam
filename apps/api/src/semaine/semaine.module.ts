import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { SemaineController } from './semaine.controller.js';
import { SemaineService } from './semaine.service.js';

@Module({
  imports: [AuthModule],
  controllers: [SemaineController],
  providers: [SemaineService],
})
export class SemaineModule {}
