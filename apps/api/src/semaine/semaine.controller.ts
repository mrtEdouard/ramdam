import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import {
  ajouterCreneauSchema,
  deplacerCreneauSchema,
  semaineDemandeeSchema,
  type AjouterCreneauDto,
  type DeplacerCreneauDto,
  type SemaineDemandee,
} from '@ramdam/shared';
import { JwtAuthGuard, type UtilisateurJwt } from '../auth/jwt-auth.guard.js';
import { UtilisateurConnecte } from '../auth/utilisateur-connecte.decorator.js';
import { IdentifiantPipe } from '../commun/identifiant.pipe.js';
import { ZodValidationPipe } from '../commun/zod-validation.pipe.js';
import { dessinerSemaine } from './semaine.pdf.js';
import { SemaineService } from './semaine.service.js';

// RG-32 : chacun ne voit que son planning. L'identifiant vient du jeton, jamais de l'adresse.
@UseGuards(JwtAuthGuard)
@Controller('semaine')
export class SemaineController {
  constructor(private readonly semaineService: SemaineService) {}

  @Get()
  lire(
    @Query(new ZodValidationPipe(semaineDemandeeSchema)) { jour }: SemaineDemandee,
    @UtilisateurConnecte() utilisateur: UtilisateurJwt,
  ) {
    return this.semaineService.lire(jour, utilisateur);
  }

  // Le calendrier du mois qui contient ce jour, semaines entières comprises.
  @Get('mois')
  mois(
    @Query(new ZodValidationPipe(semaineDemandeeSchema)) { jour }: SemaineDemandee,
    @UtilisateurConnecte() utilisateur: UtilisateurJwt,
  ) {
    return this.semaineService.mois(jour, utilisateur);
  }

  @Get('pdf')
  async pdf(
    @Query(new ZodValidationPipe(semaineDemandeeSchema)) { jour }: SemaineDemandee,
    @UtilisateurConnecte() utilisateur: UtilisateurJwt,
  ) {
    const semaine = await this.semaineService.lire(jour, utilisateur);
    return new StreamableFile(await dessinerSemaine(semaine), {
      type: 'application/pdf',
      disposition: `attachment; filename="semaine-${semaine.lundi}.pdf"`,
    });
  }

  @Post('creneaux')
  ajouter(
    @Body(new ZodValidationPipe(ajouterCreneauSchema)) dto: AjouterCreneauDto,
    @UtilisateurConnecte() utilisateur: UtilisateurJwt,
  ) {
    return this.semaineService.ajouter(dto, utilisateur);
  }

  @Patch('creneaux/:id')
  deplacer(
    @Param('id', IdentifiantPipe) id: string,
    @Body(new ZodValidationPipe(deplacerCreneauSchema)) dto: DeplacerCreneauDto,
    @UtilisateurConnecte() utilisateur: UtilisateurJwt,
  ) {
    return this.semaineService.deplacer(id, dto, utilisateur);
  }

  @Delete('creneaux/:id')
  @HttpCode(204)
  retirer(
    @Param('id', IdentifiantPipe) id: string,
    @UtilisateurConnecte() utilisateur: UtilisateurJwt,
  ) {
    return this.semaineService.retirer(id, utilisateur);
  }
}
