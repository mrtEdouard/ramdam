import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { DossiersModule } from './dossiers/dossiers.module.js';
import { FichesModule } from './fiches/fiches.module.js';
import { ImagesModule } from './images/images.module.js';
import { ModerationModule } from './moderation/moderation.module.js';
import { NotificationsModule } from './notifications/notifications.module.js';
import { OffresModule } from './offres/offres.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ProfilModule } from './profil/profil.module.js';
import { SemaineModule } from './semaine/semaine.module.js';

@Module({
  imports: [
    // Le .env est à la racine du monorepo, partagé avec Docker Compose.
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '../../.env' }),
    PrismaModule,
    AuthModule,
    DossiersModule,
    FichesModule,
    ImagesModule,
    ModerationModule,
    NotificationsModule,
    OffresModule,
    ProfilModule,
    SemaineModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
