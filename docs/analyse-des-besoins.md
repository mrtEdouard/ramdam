# Analyse des besoins — Ramdam

Ramdam est un réseau social pour les animateurs de centres de loisirs et de séjours : ils
partagent des fiches d'activité, les gardent, les commentent, et trouvent des offres de
recrutement publiées par des directeurs. Ce document formalise les besoins du cahier des
charges : acteurs, user stories priorisées, cas d'utilisation, écrans et enchaînement.

Les règles de gestion (RG-xx) renvoient au dossier de conception.

## 1. Acteurs

| Acteur         | Qui                                                                  | Ce qu'il peut faire                                                           |
| -------------- | -------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Visiteur       | Personne non connectée                                               | Créer un compte, se connecter, lire les pages légales                         |
| Animateur      | Utilisateur connecté (rôle par défaut)                               | Fiches, galerie, j'aime, commentaires, offres en lecture, profil, signalement |
| Directeur      | Animateur qui a déclaré ce rôle à l'inscription (RG-02, non vérifié) | Tout ce que fait l'animateur, plus publier et gérer ses offres                |
| Administrateur | Compte nommé par l'éditeur (jamais à l'inscription)                  | Tout ce que fait l'animateur, plus modérer les contenus signalés              |

Le Directeur et l'Administrateur héritent des cas d'utilisation de l'Animateur (généralisation
dans le diagramme).

## 2. User stories

Priorité MoSCoW : **M** indispensable (Must), **S** important (Should), **C** souhaitable
(Could), **W** pas dans cette version (Won't).

### Compte et accès

| ID    | En tant que…              | je veux…                                                              | afin de…                               | Priorité | Critères d'acceptation                                                                                     | Écran                  |
| ----- | ------------------------- | --------------------------------------------------------------------- | -------------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------- | ---------------------- |
| US-01 | visiteur                  | créer un compte avec e-mail, pseudo, mot de passe et rôle             | utiliser Ramdam                        | M        | E-mail et pseudo uniques (RG-01) ; mot de passe fort ; rôle Animateur ou Directeur ; CGU acceptées (RG-03) | Inscription            |
| US-02 | visiteur                  | me connecter                                                          | retrouver mes contenus                 | M        | Même message si e-mail inconnu ou mot de passe faux ; blocage après 5 essais par minute                    | Connexion              |
| US-03 | utilisateur               | être déconnecté si mon compte est supprimé ou suspendu                | que personne n'utilise un compte fermé | M        | Retour à la connexion avec un message                                                                      | (toutes)               |
| US-04 | visiteur                  | lire les mentions légales, les CGU et la politique de confidentialité | savoir à quoi je m'engage              | M        | Pages publiques, liées depuis l'inscription                                                                | Pages légales          |
| US-05 | utilisateur sur téléphone | installer Ramdam sur mon écran d'accueil                              | l'ouvrir comme une app                 | S        | Bouton d'installation ou étapes selon le navigateur ; « Plus tard »                                        | Fenêtre d'installation |

### Fiches d'activité

| ID    | En tant que… | je veux…                                                                                     | afin de…                       | Priorité | Critères d'acceptation                                               | Écran                   |
| ----- | ------------ | -------------------------------------------------------------------------------------------- | ------------------------------ | -------- | -------------------------------------------------------------------- | ----------------------- |
| US-10 | animateur    | publier une fiche (titre, type, âges, durée, participants, objectifs, matériel, déroulement) | partager une activité          | M        | Âge min ≤ âge max, 3 à 17 ans (RG-07) ; type « Autre » nommé (RG-21) | Nouvelle fiche          |
| US-11 | animateur    | enregistrer une fiche en brouillon                                                           | la finir plus tard             | S        | Brouillon visible de moi seul (RG-08)                                | Nouvelle fiche, Galerie |
| US-12 | animateur    | ajouter une photo de couverture et une galerie de photos                                     | rendre la fiche parlante       | S        | 10 photos au plus (RG-22) ; données GPS retirées                     | Nouvelle fiche          |
| US-13 | animateur    | modifier ou supprimer ma fiche                                                               | la tenir à jour                | M        | Seulement mes fiches (RG-09)                                         | Détail fiche, Modifier  |
| US-14 | animateur    | chercher une activité par mot, type et âge                                                   | trouver vite quoi animer       | M        | Recherche sur l'accueil et dans Activités ; « 8 ans » reconnu        | Accueil, Activités      |
| US-15 | animateur    | voir le détail d'une fiche                                                                   | la mettre en place             | M        | Infos, photos, auteur, commentaires                                  | Détail fiche            |
| US-16 | animateur    | voir l'activité la plus aimée de la semaine                                                  | découvrir les meilleures idées | C        | Une fiche « À la une » sur l'accueil                                 | Accueil                 |

### Interactions

| ID    | En tant que… | je veux…                                               | afin de…                         | Priorité | Critères d'acceptation                                    | Écran                 |
| ----- | ------------ | ------------------------------------------------------ | -------------------------------- | -------- | --------------------------------------------------------- | --------------------- |
| US-20 | animateur    | aimer une fiche                                        | encourager son auteur            | M        | Un seul j'aime par fiche (RG-12)                          | Détail fiche          |
| US-21 | animateur    | garder une fiche dans ma galerie                       | la retrouver                     | M        | Pas ma propre fiche (RG-14)                               | Détail fiche, Galerie |
| US-22 | animateur    | commenter une fiche et répondre à un commentaire       | échanger sur l'activité          | S        | Un seul niveau de réponse (RG-11)                         | Détail fiche          |
| US-23 | auteur       | être notifié quand on aime, garde ou commente ma fiche | suivre l'intérêt pour mes fiches | S        | Une notification par personne et par fiche (RG-24, RG-26) | Notifications         |
| US-24 | animateur    | consulter le profil public d'un autre animateur        | voir ses activités               | S        | Pseudo, niveau, bio, compteurs, fiches 5 par 5            | Profil public         |

### Gamification

| ID    | En tant que… | je veux…                                                                 | afin de…                          | Priorité | Critères d'acceptation                                                               | Écran             |
| ----- | ------------ | ------------------------------------------------------------------------ | --------------------------------- | -------- | ------------------------------------------------------------------------------------ | ----------------- |
| US-30 | animateur    | gagner de l'XP quand je participe                                        | être motivé à partager            | S        | Barème fixe ; pas de gain en double (RG-17, RG-18, RG-23, RG-25)                     | Profil            |
| US-31 | animateur    | voir mon niveau, ma progression et le barème                             | savoir comment progresser         | S        | 6 niveaux, barre de progression, barème dépliable                                    | Profil            |
| US-32 | animateur    | voir mes 5 derniers gains d'XP et leur raison                            | comprendre mon XP                 | C        | Historique privé                                                                     | Profil            |
| US-33 | animateur    | lancer une activité : équipes, minuteur et scores, puis de l'XP à la fin | animer sans papier ni chronomètre | S        | 10 XP, une fois par fiche et 3 fois par jour (RG-30) ; prénoms gardés sur l'appareil | Lancer l'activité |

### Offres de recrutement

| ID    | En tant que… | je veux…                                                                                  | afin de…                   | Priorité | Critères d'acceptation                                   | Écran                    |
| ----- | ------------ | ----------------------------------------------------------------------------------------- | -------------------------- | -------- | -------------------------------------------------------- | ------------------------ |
| US-40 | animateur    | parcourir les offres ouvertes et les filtrer par région, mois et type de structure        | trouver un poste           | M        | Seulement les offres ouvertes et non terminées           | Offres                   |
| US-41 | animateur    | voir le détail d'une offre et candidater                                                  | postuler                   | M        | Candidature par e-mail ou lien, hors de Ramdam           | Détail offre             |
| US-42 | directeur    | publier une offre (poste, structure, région, ville, dates, description, diplôme, contact) | recruter                   | M        | Réservé aux directeurs (RG-15) ; fin après début (RG-16) | Nouvelle offre           |
| US-43 | directeur    | choisir la région sur une carte et la ville parmi des suggestions                         | saisir vite et sans erreur | C        | Communes de la région proposées                          | Nouvelle offre           |
| US-44 | directeur    | ajouter des photos du séjour                                                              | rendre l'offre attractive  | C        | 6 photos au plus (RG-27)                                 | Nouvelle offre           |
| US-45 | directeur    | modifier, clôturer, rouvrir ou supprimer mon offre                                        | gérer mon recrutement      | M        | Seulement mes offres                                     | Détail offre, Mes offres |

### Profil et données personnelles

| ID    | En tant que… | je veux…                                   | afin de…                                | Priorité | Critères d'acceptation                       | Écran              |
| ----- | ------------ | ------------------------------------------ | --------------------------------------- | -------- | -------------------------------------------- | ------------------ |
| US-50 | utilisateur  | ajouter une photo de profil et une bio     | me présenter                            | S        | Bio de 300 caractères au plus                | Modifier le profil |
| US-51 | utilisateur  | supprimer mon compte et toutes mes données | exercer mon droit à l'effacement (RGPD) | M        | Mot de passe redemandé ; tout effacé (RG-05) | Modifier le profil |

### Modération

| ID    | En tant que…   | je veux…                                                     | afin de…               | Priorité | Critères d'acceptation                                                              | Écran            |
| ----- | -------------- | ------------------------------------------------------------ | ---------------------- | -------- | ----------------------------------------------------------------------------------- | ---------------- |
| US-60 | utilisateur    | signaler une fiche, un commentaire ou une offre              | protéger la communauté | M        | Une seule cible (RG-20) ; pas deux fois tant que c'est en attente (RG-28)           | Fenêtre Signaler |
| US-61 | administrateur | voir les contenus signalés et masquer ou ignorer             | garder un espace sain  | M        | Signalements regroupés ; décision qui clôt tous les signalements du contenu (RG-29) | Modération       |
| US-62 | administrateur | suspendre un compte et prévenir l'auteur d'un contenu masqué | sanctionner les abus   | C        | Reporté après le jury                                                               | —                |

### Hors périmètre de cette version (W)

- Messagerie entre membres.
- Candidature directement dans Ramdam.
- Vérification des diplômes des directeurs (choix volontaire : pas de documents sensibles stockés).
- Mot de passe oublié par e-mail (aucun envoi d'e-mail dans cette version).

## 3. Cas d'utilisation (pour le diagramme UML)

Système : **Ramdam**.

| Acteur                              | Cas d'utilisation                                                                                                                                                                                                                                                                                                                                            |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Visiteur                            | S'inscrire · Se connecter · Consulter les pages légales                                                                                                                                                                                                                                                                                                      |
| Animateur                           | Rechercher une activité · Consulter une fiche · Publier une fiche · Modifier / supprimer sa fiche · Aimer une fiche · Garder une fiche dans sa galerie · Commenter / répondre · Consulter ses notifications · Consulter les offres · Candidater à une offre · Gérer son profil · Supprimer son compte · Signaler un contenu · Consulter son XP et son niveau |
| Directeur (hérite d'Animateur)      | Publier une offre · Gérer ses offres (modifier, clôturer, rouvrir, supprimer)                                                                                                                                                                                                                                                                                |
| Administrateur (hérite d'Animateur) | Modérer les signalements (masquer, ignorer)                                                                                                                                                                                                                                                                                                                  |

Relations :

- « Publier une fiche », « Publier une offre », « Commenter », « Aimer », « Signaler » **incluent** « Être authentifié ».
- « Publier une fiche » est **étendu** par « Ajouter des photos » et « Enregistrer en brouillon ».
- « Publier une offre » est **étendu** par « Choisir la région sur la carte » et « Ajouter des photos ».
- « Consulter une fiche » est **étendu** par « Aimer », « Garder dans sa galerie », « Commenter », « Signaler ».
- « Supprimer son compte » **inclut** « Confirmer par mot de passe ».

## 4. Écrans et zoning

Format téléphone (393 × 852). Une barre d'onglets en bas sur tous les écrans connectés :
Accueil · Activités · « + » · Offres · Galerie. Le « + » ouvre Nouvelle fiche pour un animateur,
et l'écran Créer (fiche ou offre) pour un directeur.

| Écran                     | Objectif                         | Zones, de haut en bas                                                                                                                                                     | Action principale  | User stories                |
| ------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | --------------------------- |
| Connexion                 | Entrer dans l'app                | Logo · titre · e-mail · mot de passe · bouton · lien vers l'inscription · liens légaux                                                                                    | Se connecter       | US-02                       |
| Inscription               | Créer un compte                  | Logo · e-mail · pseudo · mot de passe et ses règles · choix du rôle · case CGU et liens · bouton                                                                          | Créer mon compte   | US-01, US-04                |
| Accueil                   | Trouver vite quoi animer         | En-tête (logo, cloche, avatar) · salutation · recherche · catégories · (résultats pendant une recherche) · à la une · activités récentes · prochaines offres              | Rechercher         | US-14, US-16, US-40         |
| Activités                 | Parcourir toutes les fiches      | Titre · recherche · filtres type et âge · liste paginée                                                                                                                   | Ouvrir une fiche   | US-14                       |
| Détail fiche              | Lire et réagir                   | Photo · type, titre, auteur · j'aime et galerie · âges, durée, participants · objectifs · matériel · déroulement · photos · actions de l'auteur · signaler · commentaires | Aimer / garder     | US-15, US-20 à US-22, US-60 |
| Nouvelle / modifier fiche | Rédiger                          | Couverture · titre · type · âges · durée · participants · objectifs · matériel · déroulement · photos · publier / brouillon                                               | Publier            | US-10 à US-13               |
| Offres                    | Trouver un poste                 | Titre et « Publier » (directeur) · « Toutes / Mes offres » (directeur) · région (carte) · mois · type · liste de cartes postales                                          | Ouvrir une offre   | US-40, US-45                |
| Détail offre              | Décider de candidater            | Photos · structure, intitulé, directeur · lieu, dates, diplôme · description · candidater ou actions du directeur · signaler                                              | Candidater         | US-41, US-45                |
| Nouvelle / modifier offre | Publier une offre                | Intitulé · structure · type · carte des régions · ville et suggestions · dates · description · diplôme · contact · photos · publier                                       | Publier l'offre    | US-42 à US-44               |
| Galerie                   | Retrouver ses fiches             | Mes fiches (brouillons compris) · fiches gardées                                                                                                                          | Ouvrir une fiche   | US-11, US-21                |
| Notifications             | Suivre l'intérêt pour ses fiches | Liste : qui, quoi, quelle fiche, quand                                                                                                                                    | Ouvrir la fiche    | US-23                       |
| Profil                    | Voir sa progression              | Photo, compteurs · pseudo, niveau, bio · modifier · barème d'XP · niveaux · derniers gains · installer · modération (admin) · déconnexion · liens légaux                  | Modifier le profil | US-30 à US-32, US-50        |
| Modifier le profil        | Gérer ses données                | Photo · bio · enregistrer · zone sensible : mot de passe et suppression                                                                                                   | Enregistrer        | US-50, US-51                |
| Profil public             | Découvrir un membre              | En-tête du profil · ses activités, 5 par 5                                                                                                                                | Ouvrir une fiche   | US-24                       |
| Modération                | Traiter les signalements         | Nombre à examiner · une carte par contenu (type, extrait, auteur, motifs, voir, ignorer, masquer)                                                                         | Masquer / ignorer  | US-61                       |
| Fenêtre Signaler          | Signaler un contenu              | Motifs · précision · envoyer                                                                                                                                              | Envoyer            | US-60                       |
| Pages légales             | S'informer                       | Titre · date · sections                                                                                                                                                   | —                  | US-04                       |

## 5. Enchaînement des écrans

| Depuis                            | Action                                            | Vers                                         | Rôle               |
| --------------------------------- | ------------------------------------------------- | -------------------------------------------- | ------------------ |
| Connexion                         | Se connecter                                      | Accueil                                      | tous               |
| Connexion                         | « Créer un compte »                               | Inscription                                  | visiteur           |
| Inscription                       | Créer mon compte                                  | Accueil                                      | visiteur           |
| Connexion, Inscription            | Liens légaux                                      | Pages légales                                | visiteur           |
| Accueil                           | Toucher une fiche (à la une, récentes, résultats) | Détail fiche                                 | tous               |
| Accueil                           | « Tout voir » activités                           | Activités                                    | tous               |
| Accueil                           | Toucher une offre / « Tout voir »                 | Détail offre / Offres                        | tous               |
| Accueil                           | Cloche                                            | Notifications                                | tous               |
| Accueil                           | Avatar                                            | Profil                                       | tous               |
| Barre d'onglets                   | « + »                                             | Nouvelle fiche                               | animateur          |
| Barre d'onglets                   | « + »                                             | Créer, puis Nouvelle fiche ou Nouvelle offre | directeur          |
| Activités, Galerie, Profil public | Toucher une fiche                                 | Détail fiche                                 | tous               |
| Détail fiche                      | Pseudo de l'auteur                                | Profil public                                | tous               |
| Détail fiche                      | Modifier                                          | Modifier la fiche                            | auteur             |
| Détail fiche, Détail offre        | Signaler                                          | Fenêtre Signaler                             | tous (sauf auteur) |
| Offres                            | Toucher une offre                                 | Détail offre                                 | tous               |
| Offres                            | Publier                                           | Nouvelle offre                               | directeur          |
| Détail offre                      | Modifier                                          | Modifier l'offre                             | directeur auteur   |
| Détail offre                      | Candidater                                        | E-mail ou site de la structure (hors app)    | tous (sauf auteur) |
| Notifications                     | Toucher une notification                          | Détail fiche                                 | tous               |
| Profil                            | Modifier le profil                                | Modifier le profil                           | tous               |
| Profil                            | Modération des signalements                       | Modération                                   | administrateur     |
| Modération                        | Voir le contenu                                   | Détail fiche ou Détail offre                 | administrateur     |
| Modifier le profil                | Supprimer définitivement                          | Connexion                                    | tous               |
| Profil                            | Se déconnecter                                    | Connexion                                    | tous               |
