import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { dossierSchema, type DossierDto } from '@ramdam/shared';
import { JwtAuthGuard, type UtilisateurJwt } from '../auth/jwt-auth.guard.js';
import { UtilisateurConnecte } from '../auth/utilisateur-connecte.decorator.js';
import { IdentifiantPipe } from '../commun/identifiant.pipe.js';
import { ZodValidationPipe } from '../commun/zod-validation.pipe.js';
import { DossiersService } from './dossiers.service.js';

// RG-35 : chacun ne voit que ses dossiers. L'identifiant vient du jeton, jamais de l'adresse.
@UseGuards(JwtAuthGuard)
@Controller('dossiers')
export class DossiersController {
  constructor(private readonly dossiersService: DossiersService) {}

  @Get()
  lister(@UtilisateurConnecte() utilisateur: UtilisateurJwt) {
    return this.dossiersService.lister(utilisateur);
  }

  @Post()
  creer(
    @Body(new ZodValidationPipe(dossierSchema)) dto: DossierDto,
    @UtilisateurConnecte() utilisateur: UtilisateurJwt,
  ) {
    return this.dossiersService.creer(dto, utilisateur);
  }

  @Patch(':id')
  @HttpCode(204)
  renommer(
    @Param('id', IdentifiantPipe) id: string,
    @Body(new ZodValidationPipe(dossierSchema)) dto: DossierDto,
    @UtilisateurConnecte() utilisateur: UtilisateurJwt,
  ) {
    return this.dossiersService.renommer(id, dto, utilisateur);
  }

  @Delete(':id')
  @HttpCode(204)
  supprimer(
    @Param('id', IdentifiantPipe) id: string,
    @UtilisateurConnecte() utilisateur: UtilisateurJwt,
  ) {
    return this.dossiersService.supprimer(id, utilisateur);
  }

  @Put(':id/fiches/:ficheId')
  @HttpCode(204)
  ranger(
    @Param('id', IdentifiantPipe) id: string,
    @Param('ficheId', IdentifiantPipe) ficheId: string,
    @UtilisateurConnecte() utilisateur: UtilisateurJwt,
  ) {
    return this.dossiersService.ranger(id, ficheId, utilisateur);
  }

  @Delete(':id/fiches/:ficheId')
  @HttpCode(204)
  sortir(
    @Param('id', IdentifiantPipe) id: string,
    @Param('ficheId', IdentifiantPipe) ficheId: string,
    @UtilisateurConnecte() utilisateur: UtilisateurJwt,
  ) {
    return this.dossiersService.sortir(id, ficheId, utilisateur);
  }
}
