-- Fichier généré par scripts/preparer-banque.mjs : ne pas le modifier à la main.
-- Ajoute 302 fiches signées Ramdam.officiel. Tout ou rien, et sans doublon si on le relance.
-- Le compte doit exister : on le crée d'abord dans l'app, avec son propre mot de passe.
\set ON_ERROR_STOP on
SET client_encoding = 'UTF8';
BEGIN;
SET LOCAL lock_timeout = '15s';

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM utilisateur WHERE pseudo = 'Ramdam.officiel') THEN
    RAISE EXCEPTION 'Le compte Ramdam.officiel n''existe pas encore : inscris-toi avec ce pseudo dans l''app, puis relance la commande. Rien n''a été ajouté.';
  END IF;
END;
$$;

-- Une fiche de la banque ne rapporte pas d'XP : 50 XP par fiche fausseraient les niveaux.
ALTER TABLE fiche DISABLE TRIGGER fiche_xp;

INSERT INTO fiche (id, auteur_id, titre, type, type_personnalise, age_min, age_max, duree_minutes,
                   nb_participants_min, nb_participants_max, lieu, en_equipes, themes, objectifs,
                   materiel, deroulement, statut, publiee_le)
SELECT b.id::uuid, u.id, b.titre, b.type::type_fiche, b.type_personnalise, b.age_min, b.age_max,
       b.duree, b.nb_min, b.nb_max, b.lieu::lieu_fiche, b.en_equipes, b.themes, b.objectifs,
       b.materiel, b.deroulement, 'PUBLIEE', now() - b.rang * interval '1 second'
FROM (VALUES
  ('019d8cb8-66db-595d-a2db-ed6b559fd9d7', 0, 'La fausse émission de télé', 'VEILLEE', NULL, 9, 17, 90, 8, 35, 'INTERIEUR', true, ARRAY['EXPRESSION', 'CREATIF', 'COOPERATION']::theme_fiche[], ARRAY['Coopérer', 'Prendre la parole', 'Imagination']::text[], ARRAY['Cartons', 'Costumes', 'Feuilles', 'Un faux micro']::text[], 'PRÉPARATION
Chaque équipe tire une rubrique : journal, météo, recette, publicité, interview, sport.

DÉROULEMENT
1. Les équipes ont 30 minutes pour écrire et répéter 3 minutes d’émission.
2. Un présentateur fait le lien entre les rubriques.
3. L’émission se joue d’une traite devant le public.
4. Une panne technique surprise oblige un groupe à improviser.
5. Si le groupe est d’accord, filmez l’émission.

SÉCURITÉ
Ne filme que les enfants dont les parents ont donné l’autorisation écrite, et ne publie rien sans accord.'),
  ('01bcc7e8-1ea3-5d66-afd9-5d6896cd2202', 1, 'Les ombres chinoises', 'VEILLEE', NULL, 5, 14, 50, 5, 25, 'INTERIEUR', false, ARRAY['EXPRESSION', 'CREATIF']::theme_fiche[], ARRAY['Imagination', 'Coopérer', 'Raconter']::text[], ARRAY['Un drap blanc', 'Une lampe', 'Carton noir', 'Bâtonnets', 'Ciseaux']::text[], 'PRÉPARATION
Tends le drap et place la lampe derrière, à 2 m. Éteins la salle.

DÉROULEMENT
1. Essayez d’abord des animaux avec les mains : oiseau, chien, lapin.
2. Par petits groupes, découpez des silhouettes et collez-les sur des bâtonnets.
3. Inventez une histoire courte avec trois personnages.
4. Chaque groupe joue derrière le drap pendant que les autres regardent.
5. Approchez et éloignez la silhouette de la lampe pour changer sa taille.

SÉCURITÉ
Utilise une lampe LED, qui ne chauffe pas, et fixe le câble au sol.'),
  ('0299f29e-a705-5fb3-a371-1341b0725d46', 2, 'Le pot à crayons tissé', 'MANUEL', NULL, 6, 13, 45, 2, 18, 'INTERIEUR', false, ARRAY['CREATIF', 'CALME']::theme_fiche[], ARRAY['Motricité fine', 'Patience', 'Recycler']::text[], ARRAY['Gobelets en carton', 'Laine', 'Ciseaux']::text[], 'PRÉPARATION
Trace un nombre impair de bandes du bord au fond du gobelet : neuf par exemple.

DÉROULEMENT
1. Coupe le long des traits jusqu’au fond.
2. Coince le bout de la laine en bas.
3. Passe devant une bande, derrière la suivante, et tourne autour du gobelet.
4. Tasse la laine à chaque tour.
5. Change de couleur avec un petit nœud à l’intérieur.
6. Replie le haut des bandes et colle-les.'),
  ('02a91384-0702-5f6e-a32d-08f1dc3a5f9a', 3, 'La pétanque des gobelets', 'JEU', NULL, 5, 14, 25, 2, 12, 'PARTOUT', true, ARRAY['SPORTIF', 'CALME']::theme_fiche[], ARRAY['Précision', 'Patience', 'Compter']::text[], ARRAY['Gobelets', 'Balles de tennis', 'Craies']::text[], 'PRÉPARATION
Écris un nombre de points sur chaque gobelet et dispose-les à différentes distances.

DÉROULEMENT
1. Chaque joueur fait rouler trois balles depuis la ligne.
2. Un gobelet renversé rapporte les points inscrits.
3. On additionne, puis on remet les gobelets en place pour le suivant.
4. Après quatre tours, on compare les totaux.

VARIANTE
Il faut faire exactement 21 points : si l’on dépasse, on revient à 10.'),
  ('03f9b558-59b5-578d-ab6d-4876b223dde2', 4, 'Le bateau qui porte le plus', 'AUTRE', 'Sciences', 6, 14, 40, 2, 24, 'PARTOUT', true, ARRAY['DECOUVERTE', 'COOPERATION', 'CREATIF']::theme_fiche[], ARRAY['Expérimenter', 'Coopérer', 'Améliorer une idée']::text[], ARRAY['Aluminium alimentaire', 'Bassine d’eau', 'Pièces ou billes']::text[], 'PRÉPARATION
Un carré d’aluminium de 20 cm par équipe.

DÉROULEMENT
1. Chaque équipe donne une forme à son bateau.
2. Elle le pose sur l’eau et ajoute les pièces une par une.
3. On note le nombre atteint avant le naufrage.
4. Elle observe où l’eau est entrée et construit une deuxième version.
5. Comparez : large ou étroit, bords hauts ou bas ?

SÉCURITÉ
Vide la bassine dès la fin et ne laisse jamais un petit seul près de l’eau.'),
  ('06fd5552-9818-51b6-a8e8-ed0047941d5c', 5, 'Dix secondes pour une photo', 'AUTRE', 'Théâtre', 6, 17, 20, 6, 30, 'PARTOUT', false, ARRAY['EXPRESSION', 'COOPERATION']::theme_fiche[], ARRAY['Coopérer', 'Imagination', 'Réagir vite']::text[], ARRAY['Cartes de lieux ou de scènes']::text[], 'PRÉPARATION
Forme des groupes de quatre à six.

DÉROULEMENT
1. L’animateur annonce un titre : « panne d’ascenseur », « mariage de fourmis ».
2. Le groupe a dix secondes pour former une image immobile.
3. L’animateur touche l’épaule d’un personnage, qui dit une phrase à voix haute.
4. Le public propose un nouveau titre à la photo.
5. On enchaîne trois photos pour raconter une histoire.'),
  ('070bf471-87ae-53d9-a4c5-bbeec22565dc', 6, 'Deux vérités, un mensonge', 'JEU', NULL, 9, 17, 20, 5, 20, 'PARTOUT', false, ARRAY['EXPRESSION', 'CALME']::theme_fiche[], ARRAY['Écoute', 'Se présenter', 'Prendre la parole']::text[], ARRAY['Feuilles', 'Crayons']::text[], 'PRÉPARATION
Donne quelques minutes à chacun pour préparer trois phrases sur lui, dont une fausse.

DÉROULEMENT
1. Un joueur lit ses trois phrases.
2. Les autres peuvent lui poser trois questions.
3. Chacun vote à main levée pour la phrase qu’il croit fausse.
4. Le joueur révèle la réponse et raconte l’histoire vraie de son choix.
5. On passe au suivant.'),
  ('0863607e-e074-5c90-ad27-94c0da44a63b', 7, 'Le conseil des émotions', 'AUTRE', 'Théâtre', 6, 14, 20, 5, 25, 'PARTOUT', false, ARRAY['EXPRESSION', 'CALME']::theme_fiche[], ARRAY['Nommer ses émotions', 'S’exprimer', 'Écoute']::text[], ARRAY['Cartes émotions']::text[], 'PRÉPARATION
Prépare des cartes : joie, colère, peur, surprise, fierté, jalousie, ennui.

DÉROULEMENT
1. Un joueur tire une carte et dit « Il pleut aujourd’hui » avec cette émotion.
2. Le groupe devine.
3. Un autre dit la même phrase avec une émotion différente.
4. À deux, on joue une courte scène en changeant d’émotion au signal.
5. Chacun cite un moment où il a ressenti l’une d’elles, s’il en a envie.'),
  ('0873b3b1-805d-539e-a2dc-cd809e731a4d', 8, 'Le secret des formes', 'JEU', NULL, 8, 16, 15, 6, 15, 'PARTOUT', false, ARRAY['COOPERATION', 'LOGIQUE']::theme_fiche[], ARRAY['Communiquer', 'Se repérer dans l’espace', 'Coopérer']::text[], ARRAY['Une longue corde nouée en boucle', 'Bandeaux']::text[], 'PRÉPARATION
Tout le monde tient la corde, yeux bandés.

DÉROULEMENT
1. Sans lâcher la corde, le groupe forme un carré.
2. Quand il pense avoir réussi, il pose la corde et regarde.
3. On recommence avec un triangle, puis une étoile ou une maison.
4. Discutez : qui a pris la parole, et comment vous êtes-vous mis d’accord ?

SÉCURITÉ
On se déplace en marchant, les mains toujours sur la corde.'),
  ('0cae8289-7954-56a1-a825-f3a0fb7502c4', 9, 'La pâte à sel', 'MANUEL', NULL, 4, 12, 60, 2, 14, 'INTERIEUR', false, ARRAY['CREATIF', 'CALME']::theme_fiche[], ARRAY['Modeler', 'Créativité', 'Mesurer']::text[], ARRAY['Farine', 'Sel fin', 'Eau tiède', 'Rouleau', 'Peinture', 'Four']::text[], 'PRÉPARATION
Mélange deux verres de farine, un verre de sel et un verre d’eau tiède, à verser petit à petit.

DÉROULEMENT
1. Pétrissez jusqu’à obtenir une pâte souple.
2. Modelez de petits objets de moins de 1 cm d’épaisseur.
3. Collez les morceaux avec un peu d’eau.
4. Laissez sécher à l’air un ou deux jours.
5. Un adulte peut finir au four, à 80 °C environ, pendant 2 heures ou plus selon l’épaisseur.
6. Peignez quand l’objet est froid.

SÉCURITÉ
La pâte ne se mange pas, elle est très salée. Le four est réservé aux adultes. Attention aux allergies au blé.'),
  ('0d94ca99-b315-54f4-ac61-5109d164ceae', 10, 'Les couches de liquides', 'AUTRE', 'Sciences', 6, 14, 30, 2, 24, 'INTERIEUR', false, ARRAY['DECOUVERTE', 'CALME']::theme_fiche[], ARRAY['Expérimenter', 'Observation', 'Prévoir']::text[], ARRAY['Un grand verre', 'Sirop', 'Eau colorée', 'Huile', 'Petits objets']::text[], 'PRÉPARATION
Prépare la même quantité de chaque liquide.

DÉROULEMENT
1. Demande quel liquide ira au fond.
2. Verse le sirop, puis l’eau colorée très doucement le long d’une cuillère, puis l’huile.
3. Regarde les couches se former.
4. Lâche un raisin, un bouchon, une perle : où s’arrêtent-ils ?
5. Expliquez : ce qui est plus dense se place dessous.

SÉCURITÉ
On ne boit pas le mélange.'),
  ('0e0296ec-7ae7-5323-a6db-a753134fc219', 11, 'Le théâtre de papier', 'MANUEL', NULL, 7, 14, 90, 3, 16, 'INTERIEUR', false, ARRAY['CREATIF', 'EXPRESSION', 'COOPERATION']::theme_fiche[], ARRAY['Raconter', 'Créativité', 'Coopérer']::text[], ARRAY['Boîtes à chaussures', 'Papier', 'Crayons', 'Bâtonnets', 'Ciseaux']::text[], 'PRÉPARATION
Découpe une ouverture sur le devant de la boîte et une fente de chaque côté.

DÉROULEMENT
1. Par groupes de trois, choisissez une histoire en trois scènes.
2. Dessinez un décor par scène, qui coulisse au fond.
3. Fabriquez les personnages sur des bâtonnets glissés par les côtés.
4. Répartissez les voix et répétez.
5. Chaque groupe joue son spectacle de 3 minutes.'),
  ('0f01a6cb-b142-5e15-a315-d9e18b905018', 12, 'Le détective aux vingt questions', 'JEU', NULL, 6, 16, 15, 3, 24, 'PARTOUT', false, ARRAY['LOGIQUE', 'CALME']::theme_fiche[], ARRAY['Déduire', 'Poser de bonnes questions', 'Écoute']::text[], ARRAY['Papiers', 'Crayons']::text[], 'PRÉPARATION
Un joueur choisit un objet, un animal ou un personnage et l’écrit sur un papier.

DÉROULEMENT
1. Les autres posent des questions auxquelles on répond par oui ou par non.
2. Ils ont vingt questions au total.
3. Commencez large : est-ce vivant ? est-ce plus grand qu’une chaise ?
4. Une proposition compte comme une question.
5. Celui qui trouve choisit le mot suivant.'),
  ('0f82ef85-90d1-5a31-ac9f-733b6a48b992', 13, 'Le facteur n’est pas passé', 'JEU', NULL, 4, 9, 15, 8, 25, 'PARTOUT', false, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Être attentif', 'Courir', 'Respecter son tour']::text[], ARRAY['Un foulard']::text[], 'PRÉPARATION
Les enfants s’assoient en cercle, tournés vers l’intérieur, avec assez d’espace derrière eux.

DÉROULEMENT
1. Le facteur marche autour du cercle, le foulard à la main, pendant que les autres chantent.
2. Il laisse tomber discrètement le foulard derrière un joueur.
3. Quand ce joueur s’en aperçoit, il ramasse le foulard et poursuit le facteur autour du cercle.
4. Si le facteur s’assoit à la place libre sans être touché, l’autre devient facteur. Sinon, il recommence.

VARIANTE
Si le facteur fait un tour complet sans que le joueur ait rien vu, celui-ci va au centre jusqu’au tour suivant.

SÉCURITÉ
Tout le monde court dans le même sens.'),
  ('100df1f6-43c3-5f76-a365-48dd6143f6a9', 14, 'Les savons colorés à offrir', 'MANUEL', NULL, 8, 15, 60, 2, 12, 'INTERIEUR', false, ARRAY['CREATIF', 'DECOUVERTE']::theme_fiche[], ARRAY['Mesurer', 'Suivre des étapes', 'Offrir']::text[], ARRAY['Base de savon à fondre', 'Moules en silicone', 'Colorant', 'Bain-marie', 'Huile végétale']::text[], 'PRÉPARATION
Coupe la base en cubes. Prévois les gants et l’aération.

DÉROULEMENT
1. Un adulte fait fondre la base au bain-marie.
2. Les enfants choisissent couleur et décor : flocons d’avoine, pétales secs.
3. L’adulte verse dans les moules.
4. Chacun ajoute son décor.
5. Après une heure, on démoule et on emballe.
6. On note les ingrédients sur l’étiquette.

SÉCURITÉ
La base chaude est manipulée uniquement par un adulte. Évite les huiles essentielles, à cause des allergies.'),
  ('101bbf23-a3bf-536c-a837-23f427c3a384', 15, 'Les Robinsons', 'GRAND_JEU', NULL, 8, 15, 150, 8, 40, 'EXTERIEUR', true, ARRAY['NATURE', 'COOPERATION', 'CREATIF']::theme_fiche[], ARRAY['Autonomie', 'Coopérer', 'Découvrir la nature']::text[], ARRAY['Bâches', 'Ficelle', 'Gourdes', 'Sacs', 'Seaux']::text[], 'PRÉPARATION
Choisis un bois autorisé avec du bois mort au sol. Trace les limites.

DÉROULEMENT
1. Les équipes ont fait naufrage. Elles doivent d’abord construire un abri pour tout leur groupe.
2. Elles fabriquent ensuite un filtre à eau de démonstration avec sable, gravier et tissu.
3. Elles inventent un signal visible de loin.
4. Les animateurs passent avec des missions : reconnaître trois arbres, réaliser un drapeau, écrire un message.
5. Visite des abris et remise en état du lieu.

SÉCURITÉ
Personne ne boit l’eau filtrée. Un adulte vérifie les abris : aucune branche lourde au-dessus des enfants. On ne coupe pas de bois vivant.'),
  ('10474bc2-9cf7-548b-a53b-2828e1bf4bce', 16, 'Les histoires à la lampe', 'VEILLEE', NULL, 6, 14, 40, 5, 25, 'PARTOUT', false, ARRAY['EXPRESSION', 'CALME']::theme_fiche[], ARRAY['Écoute', 'Imagination', 'S’apaiser']::text[], ARRAY['Lampes torches', 'Couvertures', 'Livres de contes']::text[], 'PRÉPARATION
Installe le groupe confortablement. Choisis une histoire adaptée au plus jeune.

DÉROULEMENT
1. Commence par un silence d’une minute pour écouter la nuit.
2. Raconte en changeant de voix et de rythme.
3. Arrête-toi à un moment important et demande la suite aux enfants.
4. Un enfant volontaire prend la lampe et continue.
5. Termine par une image calme et un dernier mot chuchoté.

SÉCURITÉ
Évite les histoires qui font peur juste avant le coucher.'),
  ('1156ae14-8bec-5591-ab3b-dab3226bee16', 17, 'Les îles qui rétrécissent', 'JEU', NULL, 4, 12, 15, 8, 24, 'PARTOUT', false, ARRAY['COOPERATION', 'MUSIQUE']::theme_fiche[], ARRAY['S’entraider', 'Écoute', 'Partager l’espace']::text[], ARRAY['Tapis ou grandes feuilles de journal', 'Enceinte']::text[], 'PRÉPARATION
Répartis des îles sur le sol, assez grandes pour quatre enfants.

DÉROULEMENT
1. Les enfants nagent entre les îles pendant la musique.
2. Quand elle s’arrête, tout le monde se réfugie sur une île.
3. À chaque tour, on plie ou on retire une île.
4. Personne n’est éliminé : le groupe gagne si chacun a au moins un pied au sec.

SÉCURITÉ
Fixe le papier au sol s’il glisse.'),
  ('1205162e-bc4f-5a3b-afc2-cf245d4a0a0c', 18, 'Le rallye du quartier', 'GRAND_JEU', NULL, 8, 15, 120, 8, 40, 'EXTERIEUR', true, ARRAY['DECOUVERTE', 'COOPERATION']::theme_fiche[], ARRAY['Découvrir son environnement', 'Autonomie', 'Oser parler']::text[], ARRAY['Carnets de route', 'Crayons', 'Plans', 'Appareil photo']::text[], 'PRÉPARATION
Repère le trajet à pied et prévois des questions dont la réponse se voit sur place. Préviens les commerçants que tu veux impliquer.

DÉROULEMENT
1. Chaque équipe reçoit un plan et dix missions.
2. Compter les fenêtres d’une façade, trouver une date gravée, dessiner un blason, demander l’origine d’un nom de rue.
3. Une photo prouve certaines missions.
4. Les équipes se retrouvent au parc et partagent leurs découvertes.
5. Les réponses servent à composer un plan illustré du quartier.

SÉCURITÉ
Un adulte par équipe avec les plus jeunes. Trajets validés par le directeur, gilets visibles et passages piétons obligatoires.'),
  ('12b5de3f-7bdc-553d-ac1f-43b1681ccadd', 19, 'L’origami de la cocotte à défis', 'MANUEL', NULL, 6, 13, 30, 2, 20, 'PARTOUT', false, ARRAY['CREATIF', 'CALME']::theme_fiche[], ARRAY['Suivre des étapes', 'Imagination', 'Motricité fine']::text[], ARRAY['Feuilles carrées', 'Feutres']::text[], 'PRÉPARATION
Plie une cocotte à l’avance pour montrer le résultat.

DÉROULEMENT
1. Plie les quatre coins vers le centre.
2. Retourne et recommence.
3. Plie en deux dans les deux sens, puis glisse les doigts sous les quatre coins.
4. Écris des couleurs dehors, des chiffres dedans et des défis gentils sous les rabats.
5. Joue avec trois personnes différentes et note leur défi préféré.'),
  ('149f3e74-0753-59a9-a35e-85a3d30455f1', 20, 'La cité des marchands', 'GRAND_JEU', NULL, 8, 15, 90, 15, 60, 'PARTOUT', true, ARRAY['LOGIQUE', 'COOPERATION', 'CREATIF']::theme_fiche[], ARRAY['Négocier', 'Gérer des ressources', 'Calculer']::text[], ARRAY['Papier', 'Ciseaux', 'Règles', 'Crayons', 'Jetons']::text[], 'PRÉPARATION
Chaque équipe reçoit un mélange inégal de matériel : l’une a les ciseaux, l’autre les règles, une autre le papier.

DÉROULEMENT
1. Les équipes fabriquent des formes au prix affiché par la banque : carré, triangle, cercle aux mesures exactes.
2. Pour y arriver, elles doivent échanger leur matériel.
3. La banque refuse les formes mal faites.
4. Les prix changent en cours de partie.
5. Après le classement, parlez de ce qui a paru juste ou injuste.'),
  ('14ae4f5a-e4da-538d-ac5b-3aa1e63c019c', 21, 'Jacques a dit', 'JEU', NULL, 4, 10, 10, 4, 40, 'PARTOUT', false, ARRAY['CALME', 'SPORTIF']::theme_fiche[], ARRAY['Écoute', 'Concentration', 'Connaître son corps']::text[], ARRAY[]::text[], 'PRÉPARATION
Les enfants se tiennent face au meneur, bien espacés.

DÉROULEMENT
1. Le meneur donne un ordre : « Jacques a dit, touche ton nez ». Tout le monde le fait.
2. S’il oublie « Jacques a dit », personne ne doit bouger.
3. Un enfant qui se trompe fait un tour sur lui-même et continue.
4. Le meneur accélère, puis laisse sa place.

VARIANTE
Le meneur fait un autre geste que celui qu’il annonce : il faut suivre les mots.'),
  ('159f7bfa-741b-50ae-a6b2-1b70d9dac933', 22, 'La palette du paysage', 'AUTRE', 'Arts et nature', 5, 15, 30, 2, 30, 'EXTERIEUR', false, ARRAY['NATURE', 'CREATIF']::theme_fiche[], ARRAY['Observation', 'Reconnaître les couleurs', 'S’émerveiller']::text[], ARRAY['Cartons', 'Ruban adhésif double face', 'Nuancier de peinture']::text[], 'PRÉPARATION
Colle trois bandes de double face sur un carton en forme de palette.

DÉROULEMENT
1. Chacun cherche dans la nature le plus de verts différents.
2. Il colle un minuscule morceau de feuille tombée pour chaque teinte.
3. On ajoute des bruns, des jaunes, des rouges.
4. Les équipes rangent leurs couleurs du plus clair au plus foncé.
5. Donnez un nom inventé à chaque couleur.'),
  ('16fea59d-44ef-54bd-a093-cc40d538282b', 23, 'Cache-cache tomate', 'JEU', NULL, 5, 12, 20, 6, 25, 'EXTERIEUR', false, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Observation', 'Discrétion', 'Vitesse']::text[], ARRAY[]::text[], 'PRÉPARATION
Choisis un arbre ou un mur comme base et montre à tous les limites du terrain.

DÉROULEMENT
1. Le chercheur compte jusqu’à trente contre la base pendant que les autres se cachent.
2. Quand il voit un joueur, il court à la base et l’annonce par son prénom.
3. Un joueur caché peut sortir pour toucher la base avant lui et crier « Tomate ! » : il est sauvé.
4. Le premier joueur découvert devient chercheur.

VARIANTE
Le dernier joueur caché peut délivrer tout le monde en touchant la base.

SÉCURITÉ
Fais un signal de fin connu de tous, et compte les enfants à chaque manche.'),
  ('17264edd-7fc8-59ad-a98c-4ae874423a95', 24, 'Les quatre coins', 'JEU', NULL, 5, 12, 10, 5, 5, 'PARTOUT', false, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Réagir vite', 'Communiquer']::text[], ARRAY['Plots']::text[], 'PRÉPARATION
Dispose quatre plots en carré, à 6 ou 8 m l’un de l’autre. Un joueur sur chaque plot, un cinquième au milieu. Prépare plusieurs terrains pour un grand groupe.

DÉROULEMENT
1. Les joueurs des coins échangent leurs places en se faisant des signes.
2. Le joueur du milieu essaie d’occuper un coin libre.
3. Celui qui se retrouve sans coin va au milieu.
4. On ne peut pas rester dans son coin plus de 10 secondes.

VARIANTE
Avec plus de joueurs, trace un polygone avec un coin par joueur, moins un.'),
  ('179ca2a9-7df2-568f-a466-2b4877924cf9', 25, 'La peinture au sel', 'MANUEL', NULL, 4, 10, 30, 2, 16, 'INTERIEUR', false, ARRAY['CREATIF', 'DECOUVERTE']::theme_fiche[], ARRAY['Expérimenter', 'Découvrir les couleurs', 'Motricité fine']::text[], ARRAY['Papier épais', 'Colle blanche', 'Sel fin', 'Encre ou peinture liquide', 'Pinceaux']::text[], 'PRÉPARATION
Pose chaque feuille dans un plateau pour récupérer le sel.

DÉROULEMENT
1. Dessine avec un filet de colle : une étoile, un prénom, des vagues.
2. Recouvre de sel, puis fais tomber le surplus.
3. Touche une ligne avec un pinceau plein d’encre.
4. Regarde la couleur courir toute seule dans le sel.
5. Laisse sécher à plat jusqu’au lendemain.'),
  ('18ee3e45-477c-5ea2-a1ea-42d4016908f3', 26, 'L’objet détourné', 'AUTRE', 'Improvisation', 6, 17, 15, 4, 25, 'PARTOUT', false, ARRAY['EXPRESSION', 'CREATIF']::theme_fiche[], ARRAY['Imagination', 'Oser', 'Écoute']::text[], ARRAY['Un bâton', 'Une passoire', 'Un foulard']::text[], 'PRÉPARATION
Le groupe est en cercle, un objet au centre.

DÉROULEMENT
1. Un joueur prend l’objet et s’en sert comme de tout autre chose.
2. Une passoire devient un casque, un volant, un masque.
3. Les autres devinent à voix haute.
4. Il passe l’objet au suivant.
5. On ne reprend pas une idée déjà jouée.
6. On change d’objet quand les idées ralentissent.'),
  ('1987dcf7-51ac-5641-aeda-ce9e9199b5f6', 27, 'La chasse aux doudous', 'JEU', NULL, 3, 6, 20, 4, 16, 'PARTOUT', false, ARRAY['DECOUVERTE', 'COOPERATION']::theme_fiche[], ARRAY['Observation', 'Se repérer dans l’espace', 'S’entraider']::text[], ARRAY['Peluches', 'Photos des peluches']::text[], 'PRÉPARATION
Cache des peluches du centre à hauteur d’enfant. N’utilise pas les doudous personnels, pour éviter toute inquiétude.

DÉROULEMENT
1. Montre la photo d’une peluche perdue.
2. Les enfants la cherchent, et celui qui la trouve appelle les autres.
3. Il décrit l’endroit : sous, derrière, à côté.
4. On passe à la photo suivante.
5. À la fin, on prépare un goûter pour les peluches.'),
  ('1a2e9b4e-6e2a-5aea-ac30-bd1a46778e74', 28, 'La passe à dix', 'SPORTIF', NULL, 7, 15, 20, 8, 20, 'PARTOUT', true, ARRAY['SPORTIF', 'COOPERATION']::theme_fiche[], ARRAY['Se démarquer', 'Coopérer', 'Regarder autour de soi']::text[], ARRAY['Un ballon', 'Chasubles', 'Plots']::text[], 'PRÉPARATION
Deux équipes de quatre à six joueurs sur un terrain de 15 m sur 15 m.

DÉROULEMENT
1. L’équipe qui a le ballon essaie de réussir dix passes de suite en les comptant à voix haute.
2. On ne marche pas avec le ballon et on ne le garde pas plus de 5 secondes.
3. Si le ballon tombe, sort ou est intercepté, l’autre équipe repart de zéro.
4. Dix passes valent un point.

VARIANTE
Interdis de rendre le ballon à celui qui vient de le donner.

SÉCURITÉ
Les défenseurs restent à un bras de distance du porteur.'),
  ('1b6a7597-9b21-55ab-a726-9d0e74fb4ab8', 29, 'Les semis en godets', 'AUTRE', 'Jardinage', 4, 12, 40, 2, 20, 'PARTOUT', false, ARRAY['NATURE', 'CALME']::theme_fiche[], ARRAY['Prendre soin', 'Patience', 'Comprendre la nature']::text[], ARRAY['Terreau', 'Graines de radis ou haricots', 'Godets', 'Étiquettes', 'Arrosoir']::text[], 'PRÉPARATION
Choisis des graines qui lèvent vite. Radis et haricots conviennent bien.

DÉROULEMENT
1. Remplis le godet et tasse légèrement.
2. Fais un trou de la profondeur indiquée sur le sachet.
3. Dépose les graines et recouvre-les.
4. Écris ton prénom et la date.
5. Arrose en pluie fine.
6. Mesure ta plante chaque jour et dessine-la.

SÉCURITÉ
Utilise des graines non traitées et fais laver les mains.'),
  ('1c35e613-e6e4-5a58-aa48-3696b2cbf1d9', 30, 'Les morpions géants en relais', 'SPORTIF', NULL, 7, 14, 15, 6, 12, 'PARTOUT', true, ARRAY['SPORTIF', 'LOGIQUE']::theme_fiche[], ARRAY['Stratégie', 'Vitesse', 'Esprit d’équipe']::text[], ARRAY['9 cerceaux', '3 foulards par équipe', 'Plots']::text[], 'PRÉPARATION
Pose neuf cerceaux en carré de trois sur trois. Deux équipes en file à 10 m, avec trois foulards de leur couleur.

DÉROULEMENT
1. Au signal, le premier de chaque file court poser un foulard dans un cerceau vide.
2. Il revient taper dans la main du suivant.
3. Quand les trois foulards d’une équipe sont posés, chaque joueur suivant en déplace un.
4. La première équipe qui aligne ses trois foulards marque un point.

VARIANTE
Remplace la course par des dribbles ou par une marche les yeux fixés sur une cuillère et sa balle.'),
  ('1c58f72f-608b-54cf-ae38-25bdfe366306', 31, 'Le tangram à fabriquer', 'MANUEL', NULL, 6, 14, 40, 1, 24, 'INTERIEUR', false, ARRAY['LOGIQUE', 'CREATIF', 'CALME']::theme_fiche[], ARRAY['Se repérer dans l’espace', 'Précision', 'Persévérer']::text[], ARRAY['Carton', 'Règle', 'Ciseaux', 'Modèles de figures']::text[], 'PRÉPARATION
Imprime un carré tangram ou trace-le sur du carton : cinq triangles, un carré, un parallélogramme.

DÉROULEMENT
1. Découpe les sept pièces avec soin.
2. Reconstitue d’abord le carré.
3. Essaie ensuite un chat, un bateau, un cygne, à partir des silhouettes.
4. Toutes les pièces servent et ne se chevauchent pas.
5. Invente une figure, trace son contour et défie un ami.'),
  ('1cb5d8c7-b53b-5bf9-afac-06b9efb05b84', 32, 'L’abri en branches', 'AUTRE', 'Construction', 7, 16, 90, 4, 20, 'EXTERIEUR', true, ARRAY['NATURE', 'COOPERATION', 'CREATIF']::theme_fiche[], ARRAY['Coopérer', 'Construire', 'Respecter la nature']::text[], ARRAY['Bois mort', 'Ficelle']::text[], 'PRÉPARATION
Choisis un bois où c’est permis, avec assez de bois mort au sol.

DÉROULEMENT
1. Chaque équipe repère un arbre solide pour appuyer son abri.
2. Elle place une longue branche en biais, puis des branches de chaque côté.
3. Elle couvre avec des feuilles mortes en commençant par le bas.
4. Test : toute l’équipe peut-elle s’asseoir dedans ?
5. Chaque équipe fait visiter son abri.
6. On démonte et on disperse le bois.

SÉCURITÉ
Branches légères seulement, transportées à deux. Un adulte teste chaque abri avant qu’un enfant y entre.'),
  ('1e3aabb7-5351-5391-a07c-a1940575d7d7', 33, 'Les mondes à l’envers', 'GRAND_JEU', NULL, 6, 13, 120, 15, 80, 'PARTOUT', true, ARRAY['EXPRESSION', 'CREATIF', 'COOPERATION']::theme_fiche[], ARRAY['Imagination', 'S’amuser ensemble', 'Oser']::text[], ARRAY['Costumes', 'Cartes défis', 'Objets du quotidien']::text[], 'PRÉPARATION
Annonce la journée la veille : vêtements à l’envers et règles inversées.

DÉROULEMENT
1. Commence par se dire au revoir, et finis par bonjour.
2. Les équipes affrontent des épreuves à l’envers : la course la plus lente, le dessin le moins ressemblant, le concert de silence, le relais à reculons en marchant.
3. Le dernier marque le plus de points.
4. Au goûter, les enfants dirigent et les animateurs suivent.
5. À la fin, l’équipe qui a perdu le plus d’épreuves est championne.

SÉCURITÉ
À reculons, on marche seulement, avec un partenaire qui regarde.'),
  ('1e92d7dd-1d45-5969-a7fc-0db5f8bffb3d', 34, 'La danse des foulards', 'AUTRE', 'Danse', 3, 8, 20, 4, 24, 'PARTOUT', false, ARRAY['MUSIQUE', 'EXPRESSION', 'CALME']::theme_fiche[], ARRAY['Rythme', 'S’exprimer avec son corps', 'S’apaiser']::text[], ARRAY['Foulards légers', 'Musique']::text[], 'PRÉPARATION
Un foulard par enfant. Prépare une musique douce et une plus rapide.

DÉROULEMENT
1. Les foulards sont des vagues, puis des oiseaux, puis de la neige.
2. On lance le foulard et on le rattrape avec une main, un genou, un coude.
3. À deux, on échange les foulards en l’air.
4. Pour finir, chacun s’allonge et laisse le foulard tomber doucement sur son ventre.

SÉCURITÉ
Le foulard ne se met pas autour du cou.'),
  ('1fa9e50d-84ed-543f-af7c-01ac468b59f5', 35, 'La percussion corporelle', 'AUTRE', 'Musique', 7, 17, 25, 5, 40, 'PARTOUT', false, ARRAY['MUSIQUE', 'COOPERATION']::theme_fiche[], ARRAY['Rythme', 'Écoute', 'Se synchroniser']::text[], ARRAY[]::text[], 'PRÉPARATION
Tout le monde se tient debout, en cercle.

DÉROULEMENT
1. Apprends quatre sons : poitrine, cuisses, mains, pieds.
2. Installe un rythme lent de quatre temps, répété par tous.
3. Partage le groupe en deux : l’un garde le rythme, l’autre ajoute un motif.
4. Un chef fait entrer et sortir les groupes.
5. Chaque équipe invente huit temps et les enseigne aux autres.'),
  ('22a415bd-3ea6-568c-a70e-bb2e51586bcb', 36, 'Accroche-décroche des pinces à linge', 'JEU', NULL, 5, 12, 10, 8, 30, 'PARTOUT', false, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Esquiver', 'Agilité', 'Se dépenser']::text[], ARRAY['Pinces à linge']::text[], 'PRÉPARATION
Chaque joueur accroche trois pinces sur le bas de son t-shirt.

DÉROULEMENT
1. Au signal, chacun essaie de prendre les pinces des autres.
2. Une pince prise s’accroche aussitôt à son propre t-shirt.
3. Pendant qu’on accroche une pince, on pose un genou à terre et on est protégé.
4. Après 2 minutes, celui qui a le plus de pinces gagne.

VARIANTE
À l’inverse, il faut se débarrasser de ses pinces en les accrochant aux autres.

SÉCURITÉ
Jamais de pince près du visage ni sur la peau.'),
  ('22a6aec0-d1b7-54ab-a3e2-d5b7e2d3eca7', 37, 'Le nœud humain', 'JEU', NULL, 8, 17, 15, 6, 12, 'PARTOUT', false, ARRAY['COOPERATION', 'LOGIQUE']::theme_fiche[], ARRAY['Coopérer', 'Communiquer', 'Résoudre un problème']::text[], ARRAY[]::text[], 'PRÉPARATION
Six à douze joueurs debout, en cercle serré. Fais plusieurs cercles si le groupe est grand.

DÉROULEMENT
1. Chacun tend les mains et attrape celles de deux personnes différentes, qui ne sont pas ses voisines.
2. Sans lâcher, le groupe doit se dénouer.
3. On passe par-dessus et par-dessous, doucement.
4. Si le nœud est bloqué, le groupe choisit une seule main à lâcher et à reprendre.

SÉCURITÉ
On ne tire pas. Les mains peuvent pivoter pour ne tordre aucun poignet.'),
  ('22de511c-9520-52e3-a7da-c94ad8223997', 38, 'Le mur des points communs', 'JEU', NULL, 8, 17, 20, 8, 24, 'PARTOUT', true, ARRAY['COOPERATION', 'DECOUVERTE']::theme_fiche[], ARRAY['Créer du lien', 'Écoute', 'Coopérer']::text[], ARRAY['Feuilles', 'Feutres']::text[], 'PRÉPARATION
Forme des équipes de quatre ou cinq.

DÉROULEMENT
1. Chaque équipe cherche dix points communs à tous ses membres.
2. « Avoir deux yeux » ne compte pas : il faut des choses qu’on ne voit pas.
3. Au bout de 8 minutes, chaque équipe lit sa liste.
4. Un point commun que personne d’autre n’a trouvé rapporte deux points.

VARIANTE
L’équipe invente un nom et un cri à partir de ses points communs.'),
  ('239cac9e-b6a0-50b9-a9c8-789c7c78a647', 39, 'Le message qui voyage', 'JEU', NULL, 5, 13, 10, 8, 25, 'PARTOUT', false, ARRAY['EXPRESSION', 'CALME']::theme_fiche[], ARRAY['Écoute', 'Bien articuler', 'Concentration']::text[], ARRAY[]::text[], 'PRÉPARATION
Le groupe s’assoit en cercle ou en ligne.

DÉROULEMENT
1. Le premier chuchote une phrase à l’oreille de son voisin, une seule fois.
2. La phrase circule jusqu’au dernier.
3. Il la dit à voix haute, et le premier révèle la phrase de départ.
4. On recommence dans l’autre sens.
5. Deuxième version : on fait passer une suite de trois gestes, les yeux fermés en attendant son tour.'),
  ('248ced2f-cca8-5f07-a0de-203bbb1e2e73', 40, 'Les maisons des trois petits cochons', 'JEU', NULL, 3, 7, 15, 6, 24, 'PARTOUT', false, ARRAY['SPORTIF', 'EXPRESSION']::theme_fiche[], ARRAY['Écoute', 'Imagination', 'Se dépenser']::text[], ARRAY['3 tapis ou zones', 'Un accessoire de loup']::text[], 'PRÉPARATION
Trois zones : paille, bois, briques. Relis l’histoire avec les enfants.

DÉROULEMENT
1. Les cochons commencent dans la maison de paille.
2. Le loup souffle avec tout le groupe : 1, 2, 3 ! La maison tombe et les cochons courent à la maison de bois.
3. On recommence jusqu’à la maison de briques.
4. Là, le loup souffle, tousse et tombe assis.
5. Il demande pardon, et on danse ensemble.

SÉCURITÉ
Le loup est drôle, et l’animateur montre d’abord qu’il s’agit de lui.'),
  ('26e3cc88-ef1c-57a0-af4d-5424c4d80970', 41, 'Le ciel des étoiles', 'VEILLEE', NULL, 7, 17, 45, 5, 30, 'EXTERIEUR', false, ARRAY['NATURE', 'DECOUVERTE', 'CALME']::theme_fiche[], ARRAY['Découvrir le ciel', 'Observation', 'S’émerveiller']::text[], ARRAY['Couvertures', 'Lampe avec papier rouge', 'Carte du ciel']::text[], 'PRÉPARATION
Choisis une nuit sans nuages, loin des lumières. Vérifie la carte du ciel du mois.

DÉROULEMENT
1. Attendez 15 minutes sans lampe blanche, le temps que les yeux s’habituent.
2. Repérez la Grande Ourse, puis l’étoile Polaire en prolongeant le bord de la casserole.
3. Cherchez une planète : elle scintille moins qu’une étoile.
4. Chacun invente sa constellation et raconte son histoire.
5. Restez une minute en silence à regarder.

SÉCURITÉ
Vêtements chauds, groupe compté, et aucun pointeur laser.'),
  ('277b9fcd-cb0a-5c4d-af2f-2672baade8da', 42, 'Les parachutistes', 'JEU', NULL, 4, 11, 20, 10, 30, 'PARTOUT', false, ARRAY['COOPERATION', 'SPORTIF']::theme_fiche[], ARRAY['Coopérer', 'Se synchroniser', 'Écoute']::text[], ARRAY['Une toile de parachute ou un grand drap', 'Balles légères']::text[], 'PRÉPARATION
Tout le monde tient le bord de la toile, bras détendus.

DÉROULEMENT
1. Commencez par de petites vagues, puis de grandes.
2. Montez la toile ensemble à trois et regardez-la redescendre.
3. Appelle deux prénoms quand la toile est en haut : ces enfants échangent leurs places en passant dessous.
4. Posez des balles dessus : une moitié du groupe les fait sauter dehors, l’autre essaie de les garder.

VARIANTE
Faites rouler une balle tout autour du bord sans qu’elle tombe.

SÉCURITÉ
Personne ne monte sur la toile. Un adulte surveille les enfants qui passent dessous.'),
  ('27d1b06a-96af-5a6e-aa8c-fb4cd08826e7', 43, 'Le défilé de mode en papier', 'VEILLEE', NULL, 7, 16, 60, 9, 40, 'INTERIEUR', true, ARRAY['CREATIF', 'EXPRESSION']::theme_fiche[], ARRAY['Créativité', 'Coopérer', 'Oser']::text[], ARRAY['Papier journal', 'Ruban adhésif', 'Ciseaux', 'Musique']::text[], 'PRÉPARATION
Des équipes de quatre, la même quantité de papier pour chacune et un thème tiré au sort.

DÉROULEMENT
1. Chaque équipe habille un mannequin volontaire en 30 minutes.
2. Elle prépare un texte de présentation et une démarche.
3. Le défilé passe entre deux rangées de spectateurs, en musique.
4. Le public remet un prix différent à chaque équipe : le plus pratique, le plus royal, le plus fou.

SÉCURITÉ
Rien autour du cou ni du visage. On coupe le papier à distance du mannequin.'),
  ('2858223b-a01d-58c7-a41f-f1ef418983f5', 44, 'La chorégraphie en étoile', 'AUTRE', 'Danse', 7, 17, 45, 6, 40, 'PARTOUT', false, ARRAY['MUSIQUE', 'EXPRESSION', 'COOPERATION']::theme_fiche[], ARRAY['Coopérer', 'Mémoriser', 'S’exprimer avec son corps']::text[], ARRAY['Enceinte']::text[], 'PRÉPARATION
Choisis un morceau avec des temps bien marqués.

DÉROULEMENT
1. Échauffez-vous en musique pendant 5 minutes.
2. Forme des groupes de quatre : chacun invente huit temps.
3. Chaque groupe apprend son enchaînement aux autres.
4. On assemble les parties en suivant la musique.
5. On filme pour se corriger, si c’est autorisé, puis on danse devant un public.'),
  ('28d440e7-7146-58ab-a90d-0f9354406ac4', 45, 'Le toboggan des balles mouillées', 'JEU', NULL, 5, 12, 25, 4, 20, 'EXTERIEUR', true, ARRAY['SPORTIF', 'COOPERATION']::theme_fiche[], ARRAY['Viser', 'Coopérer', 'Se rafraîchir']::text[], ARRAY['Balles éponges', 'Seaux', 'Cerceaux', 'Une corde']::text[], 'PRÉPARATION
Suspends trois cerceaux à une corde et donne un nombre de points à chacun.

DÉROULEMENT
1. Les joueurs trempent les balles éponges et les lancent dans les cerceaux.
2. Un coéquipier placé derrière récupère la balle dans un seau.
3. Si le seau attrape la balle, les points doublent.
4. Après 3 minutes, on change de lanceur.
5. On additionne les points de l’équipe.

SÉCURITÉ
Sur l’herbe, sans lancer sur les personnes. La corde est haute et bien visible.'),
  ('28e19f1f-1ef1-5368-a659-bac00a645c4e', 46, 'La capture du drapeau', 'GRAND_JEU', NULL, 8, 17, 75, 16, 60, 'EXTERIEUR', true, ARRAY['SPORTIF', 'LOGIQUE', 'COOPERATION']::theme_fiche[], ARRAY['Stratégie', 'Esprit d’équipe', 'Se repérer dans l’espace']::text[], ARRAY['2 drapeaux', 'Foulards de 2 couleurs', 'Plots', 'Sifflet']::text[], 'PRÉPARATION
Partage un grand terrain ou un bois connu en deux camps. Chaque équipe place son drapeau dans une zone visible et marque sa prison.

DÉROULEMENT
1. Chaque joueur porte un foulard à la ceinture : c’est sa vie.
2. Dans le camp adverse, un joueur qui perd son foulard va en prison.
3. Un coéquipier libère un prisonnier en le touchant : tous deux rentrent sans être inquiétés.
4. Il faut prendre le drapeau adverse et le ramener dans son camp sans perdre sa vie.
5. On joue en trois manches, avec un temps de stratégie entre chacune.

VARIANTE
Ajoute un éclaireur par équipe, qui a deux vies.

SÉCURITÉ
Délimite le terrain avec de la rubalise, interdis de garder son drapeau à moins de 5 m et place un animateur dans chaque camp.'),
  ('2af38d1d-1ac1-5d94-a707-3dff09619faf', 47, 'Le ballon capitaine', 'SPORTIF', NULL, 8, 15, 25, 10, 20, 'PARTOUT', true, ARRAY['SPORTIF', 'COOPERATION']::theme_fiche[], ARRAY['Coopérer', 'Stratégie', 'Précision']::text[], ARRAY['Un ballon', '2 cerceaux', 'Chasubles']::text[], 'PRÉPARATION
Au fond du camp adverse, pose un cerceau : le capitaine de chaque équipe s’y tient.

DÉROULEMENT
1. Les joueurs avancent par passes, sans marcher avec le ballon.
2. Un point est marqué quand le capitaine attrape le ballon sans sortir du cerceau.
3. Les défenseurs ne peuvent pas approcher à moins de 2 m du capitaine.
4. Celui qui a fait la passe gagnante devient capitaine.

VARIANTE
Place deux capitaines par équipe, chacun dans un cerceau.'),
  ('2bc462ac-ce48-5f90-af1b-e4936163f3d7', 48, 'Les jeux des pays inventés', 'SPORTIF', NULL, 6, 14, 90, 16, 60, 'EXTERIEUR', true, ARRAY['SPORTIF', 'COOPERATION']::theme_fiche[], ARRAY['Esprit d’équipe', 'Se dépasser', 'S’encourager']::text[], ARRAY['Ballons', 'Cerceaux', 'Plots', 'Chronomètre', 'Feuilles']::text[], 'PRÉPARATION
Prépare six ateliers de 10 minutes et une feuille de route par équipe. Chaque équipe se choisit un pays inventé et un drapeau.

DÉROULEMENT
1. Ouvre les jeux avec un défilé des équipes.
2. Les équipes tournent d’atelier en atelier au signal : lancer dans un cerceau, saut en longueur sans élan, relais, équilibre, adresse, corde à sauter.
3. À chaque atelier, on note le résultat de toute l’équipe.
4. Ajoute des points de fair-play.
5. Termine par une remise de médailles fabriquées par les enfants.

VARIANTE
Les équipes inventent la dernière épreuve.

SÉCURITÉ
Prévois un point d’eau à l’ombre et un animateur par zone.'),
  ('2c4d486b-641a-5414-ad84-d79867096948', 49, 'La toile de l’araignée', 'JEU', NULL, 5, 10, 10, 8, 30, 'PARTOUT', false, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Esquiver', 'Coopérer']::text[], ARRAY['Craies ou plots']::text[], 'PRÉPARATION
Trace une ligne au milieu du terrain. L’araignée ne peut se déplacer que sur cette ligne.

DÉROULEMENT
1. Les mouches doivent traverser le terrain sans être touchées.
2. Une mouche touchée s’assoit sur place et devient un morceau de toile : elle peut toucher les autres avec les bras, sans bouger.
3. On traverse dans un sens puis dans l’autre.
4. La dernière mouche devient l’araignée.

SÉCURITÉ
Les joueurs assis replient leurs jambes et gardent les mains loin des pieds.'),
  ('2d765a09-14c9-5d16-abcb-5bbbe4ba5a19', 50, 'Le puzzle des équipes mélangées', 'JEU', NULL, 7, 15, 20, 8, 32, 'INTERIEUR', true, ARRAY['COOPERATION', 'LOGIQUE']::theme_fiche[], ARRAY['Coopérer', 'Négocier', 'Observation']::text[], ARRAY['4 puzzles ou images découpées']::text[], 'PRÉPARATION
Découpe une image par équipe et mélange quelques morceaux entre les enveloppes, sans le dire.

DÉROULEMENT
1. Chaque équipe ouvre son enveloppe et reconstitue son image.
2. Elle découvre que des morceaux ne vont pas et qu’il en manque.
3. Un seul négociateur à la fois peut aller voir une autre équipe.
4. Le jeu est gagné quand toutes les images sont finies.
5. Demande qui a eu l’idée de partager en premier.'),
  ('2df10a6d-59d3-559d-aa7d-15a5e1a9db8c', 51, 'L’encre invisible', 'AUTRE', 'Sciences', 7, 14, 30, 2, 20, 'INTERIEUR', false, ARRAY['DECOUVERTE', 'LOGIQUE']::theme_fiche[], ARRAY['Expérimenter', 'Écrire', 'Patience']::text[], ARRAY['Jus de citron', 'Cotons-tiges', 'Papier', 'Une lampe chaude ou un fer']::text[], 'PRÉPARATION
Presse un citron et ajoute quelques gouttes d’eau.

DÉROULEMENT
1. Écris un message court avec le coton-tige.
2. Laisse sécher complètement.
3. Un adulte passe le papier au fer tiède, sans vapeur.
4. Les lettres brunissent et apparaissent.
5. Expliquez : le jus chauffé brunit avant le papier.
6. Échangez vos messages secrets.

SÉCURITÉ
Le fer est utilisé par un adulte seulement. Pas de bougie sous le papier.'),
  ('3035ee87-533e-59ee-a0bd-6ee2fedaaa06', 52, 'Les statues musicales', 'JEU', NULL, 3, 10, 10, 4, 40, 'PARTOUT', false, ARRAY['MUSIQUE', 'EXPRESSION']::theme_fiche[], ARRAY['Écoute', 'Maîtriser ses gestes', 'S’exprimer avec son corps']::text[], ARRAY['Enceinte']::text[], 'PRÉPARATION
Prépare trois musiques de rythmes différents.

DÉROULEMENT
1. Les enfants dansent librement.
2. À l’arrêt de la musique, tout le monde devient une statue.
3. L’animateur se promène et admire le musée.
4. Au tour suivant, il donne un thème : animal, glace, héros, arbre.
5. Personne n’est éliminé : on compte combien de temps tout le musée reste immobile.'),
  ('30e80755-d183-58d4-a376-b0a0f287e690', 53, 'La boum des consignes', 'VEILLEE', NULL, 6, 13, 30, 10, 50, 'INTERIEUR', false, ARRAY['MUSIQUE', 'SPORTIF']::theme_fiche[], ARRAY['Écoute', 'Se dépenser', 'Coopérer']::text[], ARRAY['Enceinte']::text[], 'PRÉPARATION
Prépare une musique entraînante et une liste de consignes.

DÉROULEMENT
1. Tout le monde danse.
2. À chaque arrêt, l’animateur annonce une consigne : trois pieds au sol à deux, une statue à quatre, une lettre avec les corps.
3. Le groupe le plus rapide choisit la consigne suivante.
4. Personne n’est éliminé.

SÉCURITÉ
Aucune consigne n’impose un contact : on peut toujours choisir ses partenaires ou passer.'),
  ('315f087a-b497-5ffb-ad67-d213a8e0ebd0', 54, 'La rivière aux crocodiles', 'JEU', NULL, 4, 10, 15, 6, 25, 'PARTOUT', false, ARRAY['SPORTIF', 'COOPERATION']::theme_fiche[], ARRAY['Équilibre', 'S’entraider', 'Imagination']::text[], ARRAY['Cerceaux', 'Plots']::text[], 'PRÉPARATION
Délimite une rivière de 8 à 10 m. Pose des cerceaux en guise de rochers. Deux crocodiles attendent dans l’eau.

DÉROULEMENT
1. Les explorateurs traversent en passant de rocher en rocher.
2. Les crocodiles avancent à quatre pattes et ne touchent que les joueurs qui ont un pied dans l’eau.
3. Un joueur touché devient crocodile.
4. À chaque traversée, on enlève un rocher : il faut se serrer et s’aider.

VARIANTE
Sans crocodiles, le groupe doit traverser en entier avec un nombre limité de cerceaux.

SÉCURITÉ
Colle les cerceaux au sol s’il est lisse.'),
  ('32f6ab09-c354-5713-aa61-dbc5821641cd', 55, 'Le roman-photo', 'AUTRE', 'Photographie', 8, 17, 120, 3, 20, 'PARTOUT', false, ARRAY['EXPRESSION', 'CREATIF', 'COOPERATION']::theme_fiche[], ARRAY['Raconter en images', 'Coopérer', 'Cadrer']::text[], ARRAY['Appareil photo', 'Feuilles', 'Imprimante', 'Colle', 'Feutres']::text[], 'PRÉPARATION
Vérifie les autorisations de photographier. Forme des équipes de quatre.

DÉROULEMENT
1. Écrivez une histoire en huit images.
2. Dessinez chaque case : qui, où, de près ou de loin ?
3. Répartissez les rôles : acteurs, photographe, metteur en scène.
4. Prenez deux photos par case.
5. Choisissez, imprimez, collez et ajoutez des bulles.
6. Organisez une lecture publique.

SÉCURITÉ
Aucune photo d’enfant n’est mise en ligne sans l’accord des parents.'),
  ('33f9d736-861e-5b74-a11d-48eec659e71e', 56, 'La chasse au trésor des pirates', 'GRAND_JEU', NULL, 6, 11, 90, 10, 40, 'EXTERIEUR', true, ARRAY['DECOUVERTE', 'COOPERATION', 'LOGIQUE']::theme_fiche[], ARRAY['Coopérer', 'Observation', 'Résoudre des énigmes']::text[], ARRAY['Messages codés', 'Une carte dessinée', 'Un coffre', 'Un trésor à partager']::text[], 'PRÉPARATION
Cache six indices à l’avance, dans un ordre différent pour chaque équipe. Dessine une carte et découpe-la en six morceaux.

DÉROULEMENT
1. Raconte l’histoire : le capitaine a disparu et a laissé son trésor à un équipage digne de lui.
2. Chaque équipe résout une énigme qui mène à une épreuve : adresse, chant, mémoire, nœud, devinette, observation.
3. Une épreuve réussie donne un morceau de carte.
4. Avec les six morceaux, l’équipe découvre l’emplacement du coffre.
5. Le trésor se partage entre tous les équipages.

VARIANTE
Pour les plus petits, remplace les textes par des photos des lieux.

SÉCURITÉ
Un adulte par équipe avec les moins de 8 ans. Rien n’est caché en hauteur ni près de l’eau.'),
  ('35b4ba00-1cea-508c-af9c-3ecf676ca7c7', 57, 'Qui, où et avec quoi ?', 'GRAND_JEU', NULL, 9, 16, 120, 15, 60, 'PARTOUT', true, ARRAY['LOGIQUE', 'DECOUVERTE', 'COOPERATION']::theme_fiche[], ARRAY['Déduire', 'Stratégie', 'Prendre des notes']::text[], ARRAY['Cartes de suspects', 'lieux et objets', 'Grilles', 'Crayons']::text[], 'PRÉPARATION
Prépare six suspects, six lieux et six objets. Tire une carte de chaque catégorie : c’est la solution, sous enveloppe. Répartis les autres cartes entre les postes.

DÉROULEMENT
1. Chaque équipe reçoit une grille à cocher.
2. À chaque poste, une épreuve réussie permet de voir une des cartes : elle est donc innocentée.
3. Les équipes rayent leur grille et décident du poste suivant.
4. Elles peuvent s’échanger des informations, vraies ou fausses.
5. La première accusation exacte gagne.

SÉCURITÉ
Fais circuler les équipes accompagnées si les postes sont dispersés.'),
  ('35d747ca-4f88-517e-add7-02fae2c998fe', 58, 'Le compte jusqu’à vingt', 'JEU', NULL, 8, 17, 10, 5, 20, 'PARTOUT', false, ARRAY['COOPERATION', 'CALME']::theme_fiche[], ARRAY['Écoute', 'Concentration', 'Patience']::text[], ARRAY[]::text[], 'PRÉPARATION
Le groupe est en cercle, yeux fermés ou regard au sol.

DÉROULEMENT
1. Le groupe doit compter jusqu’à vingt, un nombre par personne.
2. On ne se met pas d’accord et on ne fait aucun signe.
3. Si deux personnes parlent en même temps, on repart à un.
4. La même personne ne dit pas deux nombres de suite.
5. Quand vingt est atteint, visez trente.'),
  ('35e44663-0572-5ca7-a798-8af84b2a1124', 59, 'Le foot à quatre buts', 'SPORTIF', NULL, 7, 15, 25, 8, 20, 'EXTERIEUR', true, ARRAY['SPORTIF', 'LOGIQUE']::theme_fiche[], ARRAY['Regarder autour de soi', 'Stratégie', 'Esprit d’équipe']::text[], ARRAY['Un ballon', '8 plots', 'Chasubles']::text[], 'PRÉPARATION
Place un petit but au milieu de chaque côté d’un terrain carré. Chaque équipe en défend deux et en attaque deux.

DÉROULEMENT
1. On joue sans gardien.
2. Quand un côté est bien gardé, il faut changer le jeu vers l’autre but.
3. Un but ne vaut que si tous les joueurs de l’équipe ont passé leur moitié de terrain, au choix de l’animateur.
4. On joue deux mi-temps de 8 minutes.

VARIANTE
Un deuxième ballon entre en jeu dans les deux dernières minutes.'),
  ('36a21a16-d63a-5d4a-afe0-dee2c6d51e3a', 60, 'La pyramide de gobelets', 'JEU', NULL, 6, 16, 15, 4, 24, 'INTERIEUR', true, ARRAY['COOPERATION', 'LOGIQUE']::theme_fiche[], ARRAY['Coopérer', 'Précision', 'Communiquer']::text[], ARRAY['10 gobelets par équipe', 'Un élastique par équipe', 'Ficelle']::text[], 'PRÉPARATION
Attache quatre morceaux de ficelle à chaque élastique. Donne dix gobelets à chaque équipe de quatre.

DÉROULEMENT
1. Chaque joueur tient une ficelle. En tirant, l’élastique s’ouvre ; en relâchant, il serre le gobelet.
2. L’équipe construit une pyramide de dix gobelets sans les toucher avec les mains.
3. Un gobelet tombé se reprend avec l’élastique.
4. La première pyramide debout pendant 5 secondes gagne.

VARIANTE
Un joueur sur deux ferme les yeux et se laisse guider.'),
  ('37fa480f-f14e-59ea-a024-dad95848252d', 61, 'Les empreintes végétales sur argile', 'MANUEL', NULL, 4, 13, 45, 2, 16, 'PARTOUT', false, ARRAY['NATURE', 'CREATIF', 'CALME']::theme_fiche[], ARRAY['Observation', 'Modeler', 'Découvrir la nature']::text[], ARRAY['Argile autodurcissante', 'Rouleau', 'Feuilles et fleurs', 'Emporte-pièce']::text[], 'PRÉPARATION
Une boule d’argile par enfant et une nappe facile à nettoyer.

DÉROULEMENT
1. Étale l’argile sur 5 mm d’épaisseur.
2. Pose une feuille, nervures vers le bas, et passe le rouleau.
3. Retire doucement la feuille avec les ongles.
4. Découpe un médaillon et perce un trou.
5. Laisse sécher à plat deux jours.
6. Peins légèrement le relief avec une éponge.'),
  ('38597806-6ebf-5e12-a6bc-45e92a6891f9', 62, 'Le puissance 4 humain', 'JEU', NULL, 7, 15, 20, 8, 24, 'PARTOUT', true, ARRAY['LOGIQUE', 'COOPERATION']::theme_fiche[], ARRAY['Stratégie', 'Coopérer', 'Observation']::text[], ARRAY['Craies', 'Chasubles de 2 couleurs']::text[], 'PRÉPARATION
Trace une grille de sept colonnes et six rangées, avec un côté « bas ».

DÉROULEMENT
1. Une équipe envoie un joueur dans une colonne : il avance jusqu’à la case libre la plus basse.
2. L’autre équipe envoie le sien.
3. On peut discuter 10 secondes entre deux coups.
4. La première équipe qui aligne quatre joueurs gagne.
5. Si l’équipe manque de joueurs, elle pose des chasubles.'),
  ('38a07fcb-8cfb-5636-a79d-669ac269b199', 63, 'Le Kim visuel', 'JEU', NULL, 5, 14, 15, 3, 24, 'INTERIEUR', false, ARRAY['LOGIQUE', 'CALME']::theme_fiche[], ARRAY['Mémoriser', 'Observation', 'Concentration']::text[], ARRAY['Un plateau', '12 objets', 'Un tissu']::text[], 'PRÉPARATION
Dispose les objets sur le plateau : huit pour les petits, quinze pour les grands.

DÉROULEMENT
1. Les joueurs observent pendant une minute.
2. Recouvre le plateau et enlève un objet.
3. Qui trouve l’objet manquant ?
4. Au tour suivant, déplace aussi deux objets.
5. Pour finir, chacun écrit ou dessine tout ce dont il se souvient.

VARIANTE
Kim des odeurs, Kim du toucher ou Kim des sons : change de sens à chaque séance.'),
  ('3936b1e1-de40-5312-ab37-d7baa5013761', 64, 'L’évolution', 'JEU', NULL, 5, 12, 10, 10, 40, 'PARTOUT', false, ARRAY['SPORTIF', 'EXPRESSION']::theme_fiche[], ARRAY['Accepter de perdre', 'S’exprimer avec son corps', 'Créer du lien']::text[], ARRAY[]::text[], 'PRÉPARATION
Explique la chaîne : œuf (accroupi), poussin (penché, petites ailes), poule (debout, grandes ailes), aigle (bras écartés).

DÉROULEMENT
1. Tout le monde commence œuf et se promène.
2. On affronte un joueur du même niveau à pierre-feuille-ciseaux.
3. Le gagnant monte d’un niveau, le perdant descend d’un niveau.
4. Un aigle qui gagne va s’asseoir et encourage les autres.
5. On s’arrête quand il ne reste plus assez de joueurs pour se départager.

VARIANTE
Change les animaux : têtard, grenouille, prince. Les enfants inventent les gestes.'),
  ('3a56ceec-3b2b-5d0d-adf3-23b89950eb98', 65, 'La veillée au coin du feu', 'VEILLEE', NULL, 6, 17, 60, 8, 40, 'EXTERIEUR', false, ARRAY['MUSIQUE', 'EXPRESSION', 'CALME']::theme_fiche[], ARRAY['Créer du lien', 'Écoute', 'Chanter ensemble']::text[], ARRAY['Bois sec', 'Seaux d’eau', 'Bancs', 'Paroles de chansons']::text[], 'PRÉPARATION
Demande l’autorisation et vérifie les règles locales et la météo. Installe le cercle des enfants à 3 m du foyer.

DÉROULEMENT
1. Allume le feu avant l’arrivée des enfants.
2. Commence par des chants rythmés que tout le monde connaît.
3. Enchaîne avec un sketch ou une devinette.
4. Ralentis le rythme avec un conte puis une chanson douce.
5. Les enfants rentrent, et un adulte éteint complètement le feu.

SÉCURITÉ
Feu interdit en cas de vent, de sécheresse ou d’arrêté préfectoral. Un adulte reste toujours au feu avec de l’eau, et l’alcool à brûler est interdit. En remplacement, mets une lanterne au centre.'),
  ('3aa6958c-2ccf-5df0-a9d0-93842f9181a3', 66, 'La chaîne alimentaire', 'JEU', NULL, 7, 14, 30, 12, 40, 'EXTERIEUR', true, ARRAY['NATURE', 'SPORTIF', 'LOGIQUE']::theme_fiche[], ARRAY['Comprendre la nature', 'Stratégie', 'Se dépenser']::text[], ARRAY['Foulards de 3 couleurs', 'Jetons', 'Plots']::text[], 'PRÉPARATION
Attribue les rôles : beaucoup de sauterelles, moins de mésanges, un ou deux faucons. Pose des jetons nourriture sur le terrain.

DÉROULEMENT
1. Les sauterelles ramassent des jetons, un par un.
2. Les mésanges attrapent les sauterelles, les faucons attrapent les mésanges.
3. Un joueur attrapé donne un jeton et retourne à son abri.
4. Après 5 minutes, chaque animal doit avoir assez de jetons pour survivre.
5. Rejouez en changeant le nombre de faucons et observez ce qui se passe.'),
  ('3ad40d62-f6ac-56e4-a614-a4c5e1ee6fb6', 67, 'Les cartes qui s’ouvrent en relief', 'MANUEL', NULL, 6, 14, 40, 2, 20, 'INTERIEUR', false, ARRAY['CREATIF']::theme_fiche[], ARRAY['Précision', 'Créativité', 'Offrir']::text[], ARRAY['Papier épais', 'Ciseaux', 'Colle', 'Feutres']::text[], 'PRÉPARATION
Montre trois cartes finies.

DÉROULEMENT
1. Plie une feuille en deux.
2. Fais deux entailles de 3 cm dans le pli, écartées de 2 cm.
3. Ouvre la carte et pousse la bande vers l’intérieur : elle forme une marche.
4. Colle un dessin sur la marche.
5. Colle la carte dans une couverture d’une autre couleur.
6. Écris un message à quelqu’un.'),
  ('3b8196b3-75bb-5a50-a905-62df7b7436c8', 68, 'Les sorciers et les fées', 'JEU', NULL, 5, 10, 15, 10, 30, 'PARTOUT', false, ARRAY['SPORTIF', 'COOPERATION']::theme_fiche[], ARRAY['S’entraider', 'Imagination', 'Se dépenser']::text[], ARRAY['Chasubles', 'Balles en mousse']::text[], 'PRÉPARATION
Deux sorciers en chasuble, deux fées avec chacune une balle dans la main. Les autres sont des villageois.

DÉROULEMENT
1. Un villageois touché par un sorcier se transforme en statue.
2. Une fée le délivre en lui donnant la balle : c’est lui qui devient fée, et l’ancienne fée devient villageois.
3. Les sorciers ne peuvent pas toucher les fées.
4. Les sorciers gagnent si toutes les personnes sans balle sont des statues.

VARIANTE
Ajoute un troisième sorcier quand le groupe maîtrise bien le jeu.'),
  ('3c8471ee-38f7-5e27-a484-8f74129f2e5c', 69, 'Le slam des mots tirés', 'AUTRE', 'Écriture', 10, 17, 50, 3, 20, 'INTERIEUR', false, ARRAY['EXPRESSION', 'MUSIQUE', 'CALME']::theme_fiche[], ARRAY['Écrire', 'Jouer avec les mots', 'Prendre la parole']::text[], ARRAY['Papiers', 'Crayons', 'Un chapeau']::text[], 'PRÉPARATION
Chacun écrit cinq mots qu’il aime et les met dans le chapeau.

DÉROULEMENT
1. Tire quatre mots.
2. Écris sans t’arrêter pendant 5 minutes, sans te corriger.
3. Souligne les trois phrases qui sonnent le mieux.
4. Compose un texte court avec ces phrases et les quatre mots.
5. Entraîne-toi à le dire à voix haute en marchant.
6. Ceux qui le veulent le partagent, et le groupe claque des doigts pour applaudir.'),
  ('3d6a9ec6-c8cc-53fe-ac4e-c98682bdc47d', 70, 'Les super-héros en carton', 'MANUEL', NULL, 5, 12, 50, 2, 20, 'INTERIEUR', false, ARRAY['CREATIF', 'EXPRESSION']::theme_fiche[], ARRAY['Imagination', 'Créativité', 'Prendre confiance en soi']::text[], ARRAY['Carton', 'Tissu', 'Feutres', 'Ciseaux', 'Attaches parisiennes']::text[], 'PRÉPARATION
Découpe quelques gabarits de personnage avec bras et jambes séparés.

DÉROULEMENT
1. Demande à chacun quel petit pouvoir utile il aimerait avoir.
2. Trace et découpe le corps, les bras et les jambes.
3. Assemble avec les attaches pour que le héros bouge.
4. Ajoute une cape et un symbole.
5. Remplis sa carte d’identité : nom, pouvoir, point faible, meilleur ami.
6. Deux héros s’associent pour résoudre un problème du centre.'),
  ('3e17a9de-75fd-5e7b-a093-bfaba7e367bf', 71, 'Le petit poucet', 'GRAND_JEU', NULL, 6, 12, 60, 8, 30, 'EXTERIEUR', true, ARRAY['NATURE', 'LOGIQUE', 'COOPERATION']::theme_fiche[], ARRAY['Se repérer dans la nature', 'Observation', 'Coopérer']::text[], ARRAY['Flèches en bois', 'Tissus de couleur', 'Craies']::text[], 'PRÉPARATION
Montre cinq signes de piste : tout droit, tourner, danger, message caché, fin de piste.

DÉROULEMENT
1. Le premier groupe part avec un adulte et trace la piste avec des bâtons et des pierres.
2. Le second part 20 minutes plus tard et suit les signes.
3. Un message caché propose un défi à mi-chemin.
4. Tout le monde se retrouve à l’arrivée pour le goûter.
5. Au retour, on efface les signes.

SÉCURITÉ
Chaque groupe est accompagné, avec un téléphone et un trajet connu du directeur.'),
  ('3e7735d3-2c4c-5dfa-ab7b-9c39b4c0d133', 72, 'Le tchoukball simplifié', 'SPORTIF', NULL, 9, 16, 30, 10, 16, 'PARTOUT', true, ARRAY['SPORTIF', 'LOGIQUE']::theme_fiche[], ARRAY['Anticiper', 'Coopérer', 'Fair-play']::text[], ARRAY['Un ballon', '2 trampolines inclinés', 'Plots']::text[], 'PRÉPARATION
Installe un cadre de renvoi ou un petit trampoline incliné à chaque bout, avec une zone interdite de 3 m devant.

DÉROULEMENT
1. Les attaquants font trois passes au plus, puis tirent sur l’un des cadres.
2. Si le ballon rebondit et tombe au sol hors de la zone interdite, l’équipe marque.
3. Si la défense l’attrape avant qu’il touche le sol, elle attaque à son tour.
4. Il est interdit de gêner un adversaire ou d’intercepter ses passes.

VARIANTE
Sans cadre, on tire contre un mur sur une cible tracée à la craie.'),
  ('3e945a3c-1ba6-5e30-a7d2-1c2434635423', 73, 'Le mime en chaîne', 'VEILLEE', NULL, 7, 17, 30, 8, 30, 'PARTOUT', false, ARRAY['EXPRESSION']::theme_fiche[], ARRAY['Observation', 'S’exprimer avec son corps', 'Rire ensemble']::text[], ARRAY['Cartes de scènes']::text[], 'PRÉPARATION
Cinq joueurs sortent. Prépare une petite scène : laver un éléphant, poser une étagère, bercer un bébé.

DÉROULEMENT
1. Le public découvre la scène.
2. Le premier joueur entre et regarde le mime de l’animateur sans connaître le titre.
3. Il le refait devant le deuxième, et ainsi de suite.
4. Le dernier dit ce qu’il croit avoir vu.
5. On remonte la chaîne en demandant à chacun ce qu’il pensait mimer.'),
  ('3fb6b49f-ec72-5e7b-a4ea-183e79786553', 74, 'Les bougies en cire d’abeille roulée', 'MANUEL', NULL, 6, 14, 25, 2, 20, 'INTERIEUR', false, ARRAY['CREATIF', 'CALME']::theme_fiche[], ARRAY['Motricité fine', 'Découvrir une matière', 'Offrir']::text[], ARRAY['Plaques de cire gaufrée', 'Mèche', 'Ciseaux']::text[], 'PRÉPARATION
Garde les plaques à température ambiante pour qu’elles ne cassent pas.

DÉROULEMENT
1. Coupe une plaque en deux dans la longueur.
2. Pose la mèche au bord et replie la cire dessus en appuyant.
3. Roule bien droit et serré.
4. Coupe la mèche à 1 cm.
5. Décore avec des formes découpées dans les chutes.
6. Emballe la bougie avec un message.

SÉCURITÉ
Aucune cire chaude dans cette activité. Rappelle qu’une bougie s’allume avec un adulte.'),
  ('4084c0b2-8394-55b9-af05-fa5adb9e1989', 75, 'L’œuf volant', 'AUTRE', 'Défi de construction', 8, 17, 45, 6, 30, 'PARTOUT', true, ARRAY['COOPERATION', 'CREATIF', 'DECOUVERTE']::theme_fiche[], ARRAY['Coopérer', 'Imaginer', 'Expérimenter']::text[], ARRAY['Œufs', 'Pailles', 'Papier journal', 'Ruban adhésif', 'Ficelle', 'Bâche']::text[], 'PRÉPARATION
Chaque équipe reçoit un œuf cru et le même matériel. Étale une bâche à l’endroit de la chute.

DÉROULEMENT
1. En 25 minutes, il faut fabriquer une protection pour l’œuf.
2. Un adulte lâche chaque œuf de la même hauteur, 2 à 3 m.
3. On ouvre et on observe : intact, fêlé ou cassé ?
4. Les œufs intacts repartent de plus haut.
5. Les équipes comparent les protections qui ont marché.

SÉCURITÉ
Seul un adulte lâche les œufs, depuis un endroit stable et protégé. Vérifie les allergies et fais laver les mains après.'),
  ('40878382-1599-527c-a311-ac7b0c9d3b66', 76, 'Le vent souffle', 'JEU', NULL, 6, 15, 15, 10, 30, 'PARTOUT', false, ARRAY['SPORTIF', 'DECOUVERTE']::theme_fiche[], ARRAY['Découvrir les autres', 'Se dépenser', 'Oser parler']::text[], ARRAY['Chaises ou plots']::text[], 'PRÉPARATION
Installe les chaises en cercle, avec une de moins que le nombre de joueurs. Le joueur sans place est au milieu.

DÉROULEMENT
1. Il dit « Le vent souffle sur ceux qui… » et ajoute une chose vraie pour lui aussi : aimer le fromage, avoir des lacets.
2. Tous ceux qui sont concernés changent de place.
3. Le joueur du milieu essaie de s’asseoir.
4. « Tempête ! » fait bouger tout le monde.

SÉCURITÉ
On marche vite, sans pousser ni tirer les chaises.'),
  ('408b9dc4-98d5-5daf-ae8e-a3da36033f08', 77, 'Le quiz des bruitages', 'VEILLEE', NULL, 5, 14, 30, 6, 40, 'PARTOUT', true, ARRAY['MUSIQUE', 'DECOUVERTE']::theme_fiche[], ARRAY['Écoute', 'Imagination', 'Concentration']::text[], ARRAY['Objets sonores', 'Un drap']::text[], 'PRÉPARATION
Tends un drap et cache derrière des objets qui font du bruit : clés, papier, eau, fermeture éclair, couverts.

DÉROULEMENT
1. L’animateur produit un son, et les équipes écrivent leur réponse.
2. Après dix sons, on vérifie en rejouant chacun d’eux.
3. Chaque équipe prépare ensuite trois sons pour les autres.
4. Pour finir, le groupe raconte une tempête uniquement avec des bruits.'),
  ('42bc638f-435f-5fc1-a43b-8a993ea66355', 78, 'Le relais à l’aveugle', 'JEU', NULL, 8, 16, 20, 8, 24, 'PARTOUT', true, ARRAY['COOPERATION']::theme_fiche[], ARRAY['Confiance', 'Communiquer clairement', 'Écoute']::text[], ARRAY['Bandeaux', 'Plots', 'Objets variés']::text[], 'PRÉPARATION
Répartis des objets mous dans une zone fermée. Chaque équipe a un joueur aux yeux bandés et une voix pour le guider.

DÉROULEMENT
1. Le guide reste derrière la ligne et dirige son coéquipier à la voix.
2. Le joueur ramasse un objet de sa couleur et le rapporte.
3. Les rôles changent à chaque objet.
4. Après 6 minutes, on compte.
5. Demande à chacun ce qui l’a le mieux aidé.

SÉCURITÉ
Un animateur reste dans la zone pour éviter que deux joueurs se cognent.'),
  ('435017d7-f643-5d79-a4cb-06c77d949559', 79, 'Les gâteaux de graines pour les oiseaux', 'MANUEL', NULL, 5, 12, 40, 2, 16, 'INTERIEUR', false, ARRAY['NATURE', 'CREATIF']::theme_fiche[], ARRAY['Prendre soin des animaux', 'Mesurer', 'Observation']::text[], ARRAY['Graisse végétale solide', 'Graines pour oiseaux', 'Pots en carton', 'Ficelle', 'Bols']::text[], 'PRÉPARATION
Prépare cette activité pour l’hiver. Laisse ramollir la graisse à température ambiante.

DÉROULEMENT
1. Mélange une part de graisse et deux parts de graines.
2. Fais un trou au fond du pot et passe une ficelle avec un gros nœud.
3. Remplis et tasse.
4. Laisse durcir au frais.
5. Retire le carton et suspends hors de portée des chats.
6. Notez les espèces qui viennent.

SÉCURITÉ
Pas de graines salées ni de filets, où les oiseaux se coincent. Vérifie les allergies aux arachides et aux noix.'),
  ('47297d6b-a170-54d9-a53e-8bd87dd3d51a', 80, 'La planète à sauver', 'GRAND_JEU', NULL, 7, 14, 90, 12, 60, 'EXTERIEUR', true, ARRAY['NATURE', 'DECOUVERTE', 'COOPERATION']::theme_fiche[], ARRAY['Protéger la nature', 'Trier', 'Coopérer']::text[], ARRAY['Déchets propres à trier', 'Gants', 'Cartes questions', 'Bacs']::text[], 'PRÉPARATION
Prépare six zones : tri, eau, énergie, animaux, forêt, alimentation.

DÉROULEMENT
1. Toutes les équipes ont un ennemi commun, la montre.
2. Chaque épreuve réussie rallume un morceau d’une grande planète en carton.
3. Exemples : trier vingt objets, transporter l’eau sans perte, associer un animal à sa trace, reconstituer une chaîne alimentaire.
4. Les équipes choisissent quelle zone sauver en premier.
5. Le groupe gagne si la planète est entière au bout d’une heure.
6. Chacun repart avec un geste à essayer.

SÉCURITÉ
Déchets nettoyés, sans verre ni métal coupant.'),
  ('47578aa8-6202-56d6-ac0d-1bc994584e44', 81, 'Le mime des métiers', 'JEU', NULL, 6, 14, 20, 6, 30, 'PARTOUT', true, ARRAY['EXPRESSION']::theme_fiche[], ARRAY['S’exprimer avec son corps', 'Observation', 'Enrichir son vocabulaire']::text[], ARRAY['Cartes de métiers', 'Chronomètre']::text[], 'PRÉPARATION
Écris trente métiers, des plus connus aux plus étonnants : souffleur de verre, dresseur de puces.

DÉROULEMENT
1. Un joueur mime pendant une minute, sans son ni lettre dessinée dans l’air.
2. Son équipe devine le plus de métiers possible.
3. Il peut passer une carte, une seule fois.
4. Les équipes alternent.
5. Au dernier tour, deux joueurs miment ensemble.'),
  ('47aa73c4-0946-5c27-a4af-b1eee2cc8211', 82, 'Le badminton des records', 'SPORTIF', NULL, 7, 15, 20, 2, 20, 'PARTOUT', false, ARRAY['SPORTIF', 'COOPERATION']::theme_fiche[], ARRAY['Coordination', 'Persévérer', 'Coopérer']::text[], ARRAY['Raquettes', 'Volants', 'Chronomètre']::text[], 'PRÉPARATION
Les joueurs se mettent par deux, à 3 ou 4 m l’un de l’autre.

DÉROULEMENT
1. Chaque duo compte combien d’échanges il réussit sans que le volant tombe.
2. On fait trois essais et on garde le meilleur.
3. Les duos changent, et chacun ajoute son nouveau record à son total.
4. Pour finir, tout le groupe vise un record commun en additionnant les meilleurs scores.

SÉCURITÉ
Laisse au moins 3 m entre deux duos.'),
  ('47d0f447-3d7a-58dd-a2e1-113a1c7c0feb', 83, 'L’escape game du professeur disparu', 'GRAND_JEU', NULL, 8, 15, 60, 5, 20, 'INTERIEUR', true, ARRAY['LOGIQUE', 'COOPERATION']::theme_fiche[], ARRAY['Résoudre des énigmes', 'Coopérer', 'Observation']::text[], ARRAY['Cadenas à code', 'Boîtes', 'Énigmes imprimées', 'Lampe']::text[], 'PRÉPARATION
Prépare une pièce avec cinq énigmes qui se suivent : message en miroir, objet manquant, code de couleurs, texte à trous, carte à superposer.

DÉROULEMENT
1. Le professeur a laissé son laboratoire fermé et une bombe à paillettes prête à se déclencher.
2. Le groupe a 45 minutes pour trouver les cinq chiffres.
3. Chaque énigme ouvre une boîte qui contient la suivante.
4. Le groupe a droit à trois indices.
5. À la fin, refaites ensemble le chemin des énigmes.

VARIANTE
Pour un grand groupe, installe la même série de boîtes sur chaque table.

SÉCURITÉ
La porte de la salle n’est jamais verrouillée.'),
  ('47d1f6ba-5c31-595b-adc8-ddc7cdf0c363', 84, 'La régate de petits bateaux', 'MANUEL', NULL, 5, 13, 60, 2, 20, 'EXTERIEUR', false, ARRAY['CREATIF', 'DECOUVERTE', 'NATURE']::theme_fiche[], ARRAY['Construire', 'Expérimenter', 'Suivre des étapes']::text[], ARRAY['Bouchons de liège', 'Bâtonnets', 'Papier', 'Élastiques', 'Gouttière ou grand bac']::text[], 'PRÉPARATION
Installe une gouttière inclinée ou un long bac peu profond.

DÉROULEMENT
1. Assemble trois bouchons avec des élastiques.
2. Plante un bâtonnet et ajoute une voile en papier.
3. Pose le bateau et vérifie qu’il ne se retourne pas.
4. Deux bateaux partent ensemble : on souffle ou on évente avec un carton.
5. Change la forme de la voile et recommence.
6. Récupérez tous les bateaux pour ne rien laisser dans la nature.

SÉCURITÉ
Un adulte reste près de l’eau en permanence, même peu profonde.'),
  ('483041c2-61a5-580f-aa1d-212027c81312', 85, 'Le musée des petits formats', 'AUTRE', 'Éveil artistique', 3, 7, 30, 2, 16, 'INTERIEUR', false, ARRAY['CREATIF', 'EXPRESSION']::theme_fiche[], ARRAY['Créativité', 'Être fier de soi', 'Observation']::text[], ARRAY['Petites cartes', 'Crayons', 'Pinces à linge', 'Corde']::text[], 'PRÉPARATION
Coupe des cartes au format d’une main. Tends une corde à hauteur d’enfant.

DÉROULEMENT
1. Chaque enfant dessine ce qu’il veut sur trois cartes.
2. Il choisit celle qu’il préfère.
3. Il lui donne un titre, écrit par l’adulte.
4. On accroche les cartes.
5. Les enfants visitent le musée et disent ce qu’ils aiment dans le dessin d’un autre.'),
  ('48f9e816-a52c-52db-a41d-1231a2be930b', 86, 'Le chat et la souris en cercle', 'JEU', NULL, 4, 9, 10, 10, 25, 'PARTOUT', false, ARRAY['SPORTIF', 'COOPERATION']::theme_fiche[], ARRAY['Coopérer', 'Se dépenser']::text[], ARRAY[]::text[], 'PRÉPARATION
Les enfants forment une ronde en se tenant par la main. Une souris est dedans, un chat dehors.

DÉROULEMENT
1. Le chat essaie d’attraper la souris.
2. La ronde aide la souris : elle lève les bras pour la laisser passer et les baisse devant le chat.
3. La souris peut entrer et sortir autant qu’elle veut.
4. Quand elle est prise, ou au bout d’une minute, on choisit un autre chat et une autre souris.

SÉCURITÉ
Les bras se baissent doucement, sans bloquer le chat au cou.'),
  ('49cedf07-7d04-570b-a4a6-242a276a5f51', 87, 'Les messages codés', 'AUTRE', 'Énigmes', 7, 15, 40, 2, 24, 'INTERIEUR', true, ARRAY['LOGIQUE', 'DECOUVERTE']::theme_fiche[], ARRAY['Logique', 'Coopérer', 'Persévérer']::text[], ARRAY['Feuilles', 'Crayons', 'Attaches parisiennes', 'Modèles de codes']::text[], 'PRÉPARATION
Prépare trois codes : lettres décalées, morse, grille à trous.

DÉROULEMENT
1. Explique le décalage : A devient B, B devient C.
2. Chacun fabrique une roue à coder avec deux disques de papier.
3. Chaque équipe déchiffre un message facile, puis un autre avec un décalage inconnu.
4. Elle écrit un message pour une autre équipe.
5. Qui trouve en premier la clé de l’adversaire ?
6. Cherchez quelles lettres reviennent le plus souvent en français.'),
  ('49dfb4b7-1c7c-58dc-aadd-95ed04799f60', 88, 'La balle au mur', 'JEU', NULL, 6, 13, 15, 2, 12, 'EXTERIEUR', false, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Coordination', 'Adresse', 'Persévérer']::text[], ARRAY['Une balle rebondissante', 'Un mur sans fenêtre']::text[], 'PRÉPARATION
Trace une ligne à 2 m du mur. Vérifie qu’il n’y a pas de vitre.

DÉROULEMENT
1. Chacun son tour, on lance la balle contre le mur et on la rattrape.
2. À chaque série, on ajoute une difficulté : sans bouger, sur un pied, d’une main, en frappant dans ses mains, en faisant un tour sur soi.
3. Si la balle tombe, on passe son tour et on reprendra à la même série.
4. Le premier qui réussit toutes les séries gagne.

VARIANTE
Le groupe invente et numérote ses propres séries.'),
  ('4b365ac4-bdc0-5097-a68d-4079b3e4ce88', 89, 'L’autobus des caractères', 'AUTRE', 'Improvisation', 8, 17, 25, 6, 20, 'PARTOUT', false, ARRAY['EXPRESSION']::theme_fiche[], ARRAY['Improviser', 'Observation', 'Oser']::text[], ARRAY['6 chaises']::text[], 'PRÉPARATION
Installe des chaises comme dans un bus, avec un chauffeur.

DÉROULEMENT
1. Un passager monte avec un caractère bien marqué : très poli, enrhumé, amoureux de son sac.
2. Tous les autres attrapent aussitôt son caractère.
3. Un nouveau passager monte et apporte le sien.
4. Quand le bus est plein, le premier descend, et ainsi de suite.
5. Le public choisit le trajet le plus drôle.

SÉCURITÉ
On joue des humeurs et des manies, jamais une origine ou un handicap.'),
  ('4bca37b5-8968-5017-a141-5bb822b6fb8c', 90, 'La bataille des forces secrètes', 'GRAND_JEU', NULL, 9, 17, 60, 20, 60, 'EXTERIEUR', true, ARRAY['LOGIQUE', 'SPORTIF', 'COOPERATION']::theme_fiche[], ARRAY['Stratégie', 'Bluff', 'Mémoriser']::text[], ARRAY['Jeu de cartes', '2 drapeaux', 'Plots']::text[], 'PRÉPARATION
Deux équipes. Chaque joueur reçoit une carte secrète qui donne sa force, du 1 au roi. Chaque équipe cache son drapeau dans une zone annoncée.

DÉROULEMENT
1. Quand un joueur touche un adversaire, ils se montrent leurs cartes.
2. La carte la plus forte gagne et le perdant donne la sienne. Il va en rechercher une au quartier général.
3. Le 1 bat le roi, mais perd contre toutes les autres.
4. Il faut découvrir qui est fort et rapporter le drapeau adverse.
5. Au bout de 25 minutes, on échange les camps.

SÉCURITÉ
Fixe les limites du terrain et un signal de rassemblement.'),
  ('4f42ab4a-ce2f-51d6-a96f-86bca2ea8696', 91, 'Le film image par image', 'AUTRE', 'Vidéo', 8, 17, 120, 2, 16, 'INTERIEUR', false, ARRAY['CREATIF', 'EXPRESSION', 'DECOUVERTE']::theme_fiche[], ARRAY['Patience', 'Créativité', 'Coopérer']::text[], ARRAY['Tablette avec application', 'Pied', 'Pâte à modeler', 'Décors en carton']::text[], 'PRÉPARATION
Fixe la tablette : elle ne doit plus bouger. Prévois un éclairage constant.

DÉROULEMENT
1. Écrivez une histoire simple avec deux personnages.
2. Fabriquez les personnages et le décor.
3. Prenez une photo, déplacez un peu le personnage, reprenez une photo.
4. Comptez environ dix images par seconde.
5. Regardez, coupez et ajoutez les voix.
6. Projetez les films devant tout le monde.'),
  ('50389787-d9b3-590d-a9e4-6d5fc5538f20', 92, 'Les masques en papier mâché', 'MANUEL', NULL, 6, 14, 120, 2, 14, 'INTERIEUR', false, ARRAY['CREATIF', 'EXPRESSION']::theme_fiche[], ARRAY['Modeler', 'Patience', 'Imagination']::text[], ARRAY['Ballons de baudruche', 'Papier journal', 'Colle à tapisser sans fongicide', 'Peinture', 'Élastique']::text[], 'PRÉPARATION
Prévois deux séances. Gonfle les ballons, prépare la colle et protège les tables.

DÉROULEMENT
1. Colle trois couches de bandes de journal sur la moitié du ballon.
2. Ajoute des reliefs avec du papier froissé.
3. Laisse sécher un ou deux jours.
4. Éclate le ballon, découpe les bords et les yeux avec un adulte.
5. Peins une couche claire, puis le décor.
6. Ajoute un élastique et présente ton personnage.

SÉCURITÉ
Vérifie les allergies au latex et le bon écart des yeux.'),
  ('504faadf-62a3-5755-a821-b6f91ba917bf', 93, 'Jour et nuit', 'SPORTIF', NULL, 6, 12, 15, 10, 30, 'PARTOUT', true, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Écoute', 'Réagir vite', 'Vitesse']::text[], ARRAY['Plots']::text[], 'PRÉPARATION
Deux équipes, les Jours et les Nuits, s’alignent dos à dos au milieu, à 2 m l’une de l’autre. Chaque équipe a un refuge 15 m devant elle.

DÉROULEMENT
1. L’animateur raconte une histoire.
2. S’il dit le mot « jour », les Jours s’enfuient vers leur refuge et les Nuits les poursuivent. S’il dit « nuit », c’est l’inverse.
3. Un joueur touché avant son refuge passe dans l’autre équipe.
4. On rejoue plusieurs fois et on compte les équipes à la fin.

VARIANTE
Remplace les mots par des calculs : résultat pair pour une équipe, impair pour l’autre.'),
  ('51043f7c-a8b1-54e6-a32d-82a5663d9b0e', 94, 'Le goûter à l’aveugle', 'AUTRE', 'Cuisine', 6, 14, 30, 3, 20, 'INTERIEUR', false, ARRAY['DECOUVERTE', 'CALME']::theme_fiche[], ARRAY['Découvrir ses sens', 'Enrichir son vocabulaire', 'Oser goûter']::text[], ARRAY['Aliments variés', 'Bandeaux', 'Cuillères', 'Verres d’eau']::text[], 'PRÉPARATION
Relève les allergies et les régimes de chacun. Prépare huit aliments simples : pomme, concombre, pain, fromage, chocolat.

DÉROULEMENT
1. Un volontaire met le bandeau.
2. Il sent d’abord, puis goûte un petit morceau.
3. Il décrit : croquant, acide, doux, salé.
4. Il devine l’aliment.
5. Refais l’essai en se pinçant le nez : que reste-t-il du goût ?
6. Votez pour la surprise du jour.

SÉCURITÉ
Une cuillère par personne. On annonce à l’avance la liste des aliments possibles, et personne n’est forcé de goûter.'),
  ('514e9b6a-c657-5a3b-af96-20451a2797c7', 95, 'Le jardin dans un bocal', 'MANUEL', NULL, 7, 15, 45, 2, 16, 'PARTOUT', false, ARRAY['NATURE', 'CREATIF', 'CALME']::theme_fiche[], ARRAY['Découvrir la nature', 'Soigner', 'Observation']::text[], ARRAY['Bocaux larges', 'Gravier', 'Charbon de bois', 'Terreau', 'Petites plantes', 'Mousse']::text[], 'PRÉPARATION
Choisis des plantes qui aiment l’humidité, comme la fougère naine ou la fittonia.

DÉROULEMENT
1. Verse 2 cm de gravier, puis une fine couche de charbon.
2. Ajoute 5 cm de terreau.
3. Installe les plantes avec une cuillère et tasse doucement.
4. Pose de la mousse et une petite figurine.
5. Vaporise un peu d’eau.
6. Observe chaque jour la buée et note quand il faut aérer.

SÉCURITÉ
Lave-toi les mains après avoir touché la terre.'),
  ('51ba42fd-4d10-5422-a484-7f8706f44bae', 96, 'L’enquête grandeur nature', 'GRAND_JEU', NULL, 8, 15, 90, 12, 50, 'PARTOUT', true, ARRAY['LOGIQUE', 'COOPERATION', 'EXPRESSION']::theme_fiche[], ARRAY['Déduire', 'Écoute', 'Esprit d’équipe']::text[], ARRAY['Fiches de suspects', 'Indices', 'Costumes', 'Carnets']::text[], 'PRÉPARATION
Écris une histoire simple : un objet volé, six suspects, un lieu, un moyen. Chaque animateur joue un suspect et connaît son alibi.

DÉROULEMENT
1. Présente la scène : la recette secrète du cuisinier a disparu.
2. Les équipes interrogent les suspects et relèvent les indices répartis dans le centre.
3. Chaque indice permet d’éliminer un suspect, un lieu ou un moyen.
4. Une équipe qui pense savoir rend une accusation écrite. Si elle se trompe, elle attend 10 minutes.
5. Tout le monde se retrouve pour la reconstitution.

VARIANTE
Un complice glissé parmi les joueurs donne de faux indices.

SÉCURITÉ
Une disparition d’objet suffit : inutile de parler de meurtre avec les plus jeunes.'),
  ('51cdd82a-6354-507a-a2e2-ab9d125c40ff', 97, 'La balle aux prisonniers', 'SPORTIF', NULL, 7, 15, 30, 10, 30, 'PARTOUT', true, ARRAY['SPORTIF', 'LOGIQUE']::theme_fiche[], ARRAY['Viser', 'Stratégie', 'Esprit d’équipe']::text[], ARRAY['Un ballon en mousse', 'Plots', 'Chasubles']::text[], 'PRÉPARATION
Trace deux camps côte à côte. Derrière chaque camp, une bande sert de prison à l’équipe adverse.

DÉROULEMENT
1. On tire au sort l’équipe qui commence. Elle lance le ballon sur les joueurs d’en face.
2. Un joueur touché, si le ballon tombe ensuite au sol, va en prison derrière le camp adverse.
3. S’il bloque le ballon sans le faire tomber, c’est le tireur qui va en prison.
4. Un prisonnier se libère en touchant un adversaire depuis la prison.
5. L’équipe qui a emprisonné tous ses adversaires gagne.

VARIANTE
Le médecin : un joueur secret peut délivrer un prisonnier en le touchant, jusqu’à ce qu’il soit pris lui-même.

SÉCURITÉ
Ballon en mousse, tirs sous les épaules : un tir à la tête ne compte pas.'),
  ('5204ac02-2841-5641-a926-1b76bd565369', 98, 'Les échecs en musique douce', 'JEU', NULL, 7, 17, 45, 2, 20, 'INTERIEUR', false, ARRAY['LOGIQUE', 'CALME']::theme_fiche[], ARRAY['Stratégie', 'Concentration', 'Fair-play']::text[], ARRAY['Jeux d’échecs', 'Musique calme']::text[], 'PRÉPARATION
Un plateau pour deux. Affiche les déplacements des pièces.

DÉROULEMENT
1. Pour débuter, jouez seulement avec les pions : le premier qui atteint l’autre bord gagne.
2. Ajoutez les tours, puis les fous, puis les autres pièces.
3. Avant et après la partie, on se serre la main.
4. Un joueur bloqué peut demander un conseil.
5. Chaque duo montre un coup dont il est fier.

VARIANTE
À quatre, par équipes de deux qui jouent un coup sur deux sans se parler.'),
  ('52afe27b-a02d-5d73-ac7c-3b909d1e7597', 99, 'Le nid le plus solide', 'AUTRE', 'Défi de construction', 5, 12, 40, 4, 20, 'EXTERIEUR', true, ARRAY['NATURE', 'CREATIF', 'COOPERATION']::theme_fiche[], ARRAY['Coopérer', 'Construire', 'Découvrir les animaux']::text[], ARRAY['Brindilles', 'Herbes sèches', 'Boue', 'Petits cailloux', 'Un ventilateur en carton']::text[], 'PRÉPARATION
Montre des images de nids différents.

DÉROULEMENT
1. Chaque équipe construit un nid avec ce qu’elle trouve par terre.
2. Interdiction d’utiliser de la ficelle ou de la colle.
3. Le nid doit porter cinq cailloux.
4. On l’évente avec un carton : est-ce qu’il tient ?
5. Demande ce qui est difficile quand on n’a qu’un bec.

SÉCURITÉ
On ne touche jamais à un vrai nid, même s’il paraît vide.'),
  ('52e21bb5-ba85-57c0-aed2-eca3fb959673', 100, 'Le gardien de la clairière', 'JEU', NULL, 6, 12, 20, 8, 20, 'EXTERIEUR', false, ARRAY['NATURE', 'SPORTIF']::theme_fiche[], ARRAY['Se déplacer sans bruit', 'Observation', 'Patience']::text[], ARRAY['Une cloche ou un trousseau de clés', 'Un bandeau']::text[], 'PRÉPARATION
Le gardien s’assoit les yeux bandés, la cloche posée devant lui. Les autres sont à 15 m en cercle.

DÉROULEMENT
1. En silence, l’animateur désigne un joueur du doigt.
2. Ce joueur s’approche pour prendre la cloche sans se faire entendre.
3. Le gardien pointe la direction du bruit. S’il désigne le bon endroit, le joueur retourne à sa place.
4. Celui qui rapporte la cloche devient gardien.

VARIANTE
Fais avancer deux ou trois joueurs à la fois.

SÉCURITÉ
Enlève les branches et les pierres autour du gardien.'),
  ('545bf934-15ed-51d0-a550-c1f8aefd0ea2', 101, 'Le jeu du trappeur', 'GRAND_JEU', NULL, 7, 14, 90, 15, 50, 'EXTERIEUR', true, ARRAY['NATURE', 'SPORTIF', 'LOGIQUE']::theme_fiche[], ARRAY['Se repérer dans la nature', 'Stratégie', 'Observation']::text[], ARRAY['Cartes d’animaux', 'Foulards', 'Un comptoir']::text[], 'PRÉPARATION
Dans un bois connu, accroche des cartes d’animaux à hauteur d’enfant. Leur valeur dépend de leur rareté.

DÉROULEMENT
1. Les trappeurs photographes partent chercher les animaux.
2. Ils ne rapportent qu’une carte à la fois au comptoir.
3. Deux gardes forestiers se déplacent : s’ils touchent un joueur, il rend sa carte.
4. Le comptoir annonce de temps en temps qu’un animal vaut double.
5. On finit en présentant l’animal le plus rare et son mode de vie.

SÉCURITÉ
Montre les limites avant de commencer, fais circuler les enfants à deux et préviens des tiques.'),
  ('54bf8f35-3b56-5ebe-af8d-dd9595e9dbbd', 102, 'La kermesse des enfants', 'GRAND_JEU', NULL, 5, 14, 120, 20, 100, 'PARTOUT', false, ARRAY['CREATIF', 'COOPERATION', 'DECOUVERTE']::theme_fiche[], ARRAY['Créativité', 'Prendre des responsabilités', 'Accueillir']::text[], ARRAY['Balles', 'Boîtes', 'Cartons', 'Tickets', 'Tables']::text[], 'PRÉPARATION
La veille, chaque groupe choisit et fabrique son stand.

DÉROULEMENT
1. Idées de stands : chamboule-tout, pêche aux canards, mémoire à l’aveugle, lancer d’anneaux, parcours de billes.
2. La moitié des enfants tient les stands pendant que l’autre joue.
3. Chaque partie est récompensée par un ticket, gagnée ou non.
4. On échange les rôles à mi-parcours.
5. Les tickets de tout le groupe débloquent une surprise commune.'),
  ('54f0ebd0-913a-5ac7-a83a-7377c1980ab8', 103, 'Pierre, feuille, ciseaux géant', 'SPORTIF', NULL, 6, 13, 15, 10, 40, 'PARTOUT', true, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Réagir vite', 'Se mettre d’accord', 'Esprit d’équipe']::text[], ARRAY['Plots']::text[], 'PRÉPARATION
Deux équipes et un refuge à chaque bout du terrain. Montre la pose de chaque signe avec tout le corps.

DÉROULEMENT
1. Chaque équipe se réunit et choisit un signe en secret.
2. Les deux équipes s’alignent face à face au milieu.
3. À trois, elles montrent leur signe ensemble.
4. L’équipe gagnante poursuit l’autre jusqu’à son refuge. Les joueurs touchés changent d’équipe.
5. En cas d’égalité, on se réunit de nouveau.

VARIANTE
Invente trois personnages adaptés au thème du séjour : lutin, sorcier et géant par exemple.'),
  ('5504a6ba-6494-56dd-af96-1e3c81f3bd8e', 104, 'Les espions', 'GRAND_JEU', NULL, 9, 16, 90, 16, 60, 'PARTOUT', true, ARRAY['LOGIQUE', 'EXPRESSION', 'SPORTIF']::theme_fiche[], ARRAY['Discrétion', 'Déduire', 'Bluff']::text[], ARRAY['Enveloppes', 'Badges', 'Messages codés', 'Foulards']::text[], 'PRÉPARATION
Deux agences. Dans chacune, deux joueurs sont secrètement des agents doubles.

DÉROULEMENT
1. Chaque agence doit réunir cinq documents répartis sur le terrain.
2. Un joueur touché par l’adversaire donne un indice, vrai ou faux.
3. Les agents doubles ralentissent leur agence sans se faire remarquer.
4. À mi-parcours, chaque agence se réunit et vote pour désigner un suspect.
5. À la fin, on compte les documents et on démasque les agents doubles.

SÉCURITÉ
Explique bien que jouer un rôle n’est pas mentir à ses amis. Termine par un temps d’échange.'),
  ('5537cd74-0d91-5172-abb4-3ca321e92ff5', 105, 'Le mur sonore', 'JEU', NULL, 8, 16, 15, 9, 30, 'PARTOUT', true, ARRAY['COOPERATION', 'EXPRESSION']::theme_fiche[], ARRAY['Communiquer', 'Écoute', 'Trouver des solutions']::text[], ARRAY['Cartes de messages', 'Plots']::text[], 'PRÉPARATION
Trois équipes en triangle. L’une doit transmettre un message à une autre, placée à 15 m. La troisième se met entre les deux.

DÉROULEMENT
1. L’équipe émettrice crie ou mime son message, une phrase courte.
2. L’équipe du milieu fait du bruit pour la couvrir, sans bouger de sa ligne.
3. L’équipe réceptrice écrit ce qu’elle comprend.
4. On change les rôles, puis on compare le nombre de mots justes.

SÉCURITÉ
Manches de 30 secondes, loin d’un voisinage et sans crier dans l’oreille de quelqu’un.'),
  ('55a0c66b-4e87-585d-af5e-d6e0fcda6c9f', 106, 'Le masque d’animal en assiette', 'MANUEL', NULL, 3, 8, 35, 2, 18, 'INTERIEUR', false, ARRAY['CREATIF', 'EXPRESSION']::theme_fiche[], ARRAY['Motricité fine', 'Imagination', 'Reconnaître les animaux']::text[], ARRAY['Assiettes en carton', 'Peinture', 'Papier', 'Colle', 'Bâtonnets']::text[], 'PRÉPARATION
Découpe les yeux à l’avance.

DÉROULEMENT
1. Chaque enfant choisit son animal.
2. Il peint l’assiette.
3. Il colle oreilles, moustaches ou bec.
4. Un adulte fixe un bâtonnet pour tenir le masque.
5. Tous les animaux se retrouvent : chacun fait son cri et sa démarche, les autres devinent.'),
  ('55ee9a35-8e34-5c5a-aacf-6005d52faba3', 107, 'Les défis des animateurs', 'GRAND_JEU', NULL, 6, 15, 60, 15, 80, 'PARTOUT', true, ARRAY['COOPERATION', 'EXPRESSION']::theme_fiche[], ARRAY['Esprit d’équipe', 'S’amuser ensemble', 'Oser']::text[], ARRAY['Cartes défis', 'Matériel varié', 'Tableau des scores']::text[], 'PRÉPARATION
Chaque animateur choisit un défi où il se croit imbattable.

DÉROULEMENT
1. Les équipes se présentent devant l’animateur de leur choix.
2. Elles tentent de le battre : lancer de chaussette, grimace la plus longue, devinettes, équilibre.
3. Une victoire rapporte deux points, une belle défaite un point.
4. Un défi ne se tente qu’une fois par équipe.
5. Pour finir, toutes les équipes affrontent ensemble tous les animateurs.'),
  ('56480e10-bc87-5882-a5c3-027eed4168d1', 108, 'Les instruments de récupération', 'MANUEL', NULL, 4, 12, 60, 2, 18, 'PARTOUT', false, ARRAY['MUSIQUE', 'CREATIF', 'DECOUVERTE']::theme_fiche[], ARRAY['Découvrir les sons', 'Recycler', 'Créativité']::text[], ARRAY['Boîtes', 'Élastiques', 'Riz ou lentilles', 'Tubes en carton', 'Ruban adhésif', 'Gommettes']::text[], 'PRÉPARATION
Prépare trois modèles : maracas, guitare à élastiques, bâton de pluie.

DÉROULEMENT
1. Chaque enfant choisit un instrument.
2. Maracas : remplis une bouteille au quart, ferme-la et colle le bouchon.
3. Guitare : tends des élastiques de tailles différentes sur une boîte ouverte.
4. Bâton de pluie : un adulte plante des cure-dents coupés dans un tube, on ajoute du riz, on ferme.
5. Décorez, puis jouez ensemble un rythme.

SÉCURITÉ
Ferme solidement les récipients. Les petites graines sont réservées aux adultes pour les moins de 4 ans.'),
  ('59a1c232-5877-53b7-adc3-9c702317936f', 109, 'La bataille des quatre royaumes', 'GRAND_JEU', NULL, 7, 14, 90, 20, 80, 'EXTERIEUR', true, ARRAY['SPORTIF', 'LOGIQUE', 'COOPERATION']::theme_fiche[], ARRAY['Stratégie', 'Négocier', 'Esprit d’équipe']::text[], ARRAY['Foulards de 4 couleurs', 'Jetons de ressources', 'Plots']::text[], 'PRÉPARATION
Quatre châteaux aux coins du terrain, chacun avec une réserve de jetons : bois, pierre, blé, or.

DÉROULEMENT
1. Chaque royaume doit réunir trois jetons de chaque ressource pour construire son donjon.
2. Il peut commercer avec les autres au marché central, où personne ne se bat.
3. En dehors du marché, on peut prendre le foulard d’un adversaire : il donne un jeton pour le récupérer.
4. Des ateliers tenus par les animateurs rapportent aussi des ressources.
5. Le premier donjon achevé met fin à la partie.

SÉCURITÉ
On prend le foulard, jamais le bras. Un animateur se tient au marché.'),
  ('59df2870-1dd2-5c0f-a8bb-1d21a76c9871', 110, 'Les bulles géantes', 'MANUEL', NULL, 4, 14, 40, 2, 20, 'EXTERIEUR', false, ARRAY['DECOUVERTE', 'CREATIF']::theme_fiche[], ARRAY['Expérimenter', 'S’émerveiller', 'Patience']::text[], ARRAY['Eau', 'Liquide vaisselle', 'Fécule de maïs', 'Baguettes', 'Cordelette en coton', 'Bassines']::text[], 'PRÉPARATION
La veille, mélange 1 litre d’eau, 10 cl de liquide vaisselle et 2 cuillères à soupe de fécule de maïs délayée.

DÉROULEMENT
1. Attache une cordelette entre deux baguettes et une autre, plus longue, pour former une boucle.
2. Trempe toute la boucle.
3. Lève les baguettes, écarte-les doucement et recule.
4. Referme les baguettes pour libérer la bulle.
5. Testez avec plus ou moins de savon et comparez.

SÉCURITÉ
Sol en herbe, car le savon rend le bitume glissant. Rince les yeux à l’eau claire en cas de contact.'),
  ('5b5391d9-baf9-5e2a-a651-2a21831b4203', 111, 'Le loto de la nature', 'JEU', NULL, 4, 12, 40, 4, 30, 'EXTERIEUR', true, ARRAY['NATURE', 'DECOUVERTE']::theme_fiche[], ARRAY['Observation', 'Découvrir la nature', 'Coopérer']::text[], ARRAY['Grilles de loto', 'Crayons', 'Sacs en papier']::text[], 'PRÉPARATION
Fais une promenade à l’avance pour vérifier que tout se trouve : feuille dentelée, plume, mousse, pierre ronde, trace d’animal.

DÉROULEMENT
1. Chaque équipe reçoit une grille de neuf cases.
2. Elle cherche chaque élément et coche la case.
3. Ce qui est vivant se regarde sans être cueilli.
4. Une ligne terminée donne le droit de poser une devinette au groupe.
5. À la fin, on partage les plus belles découvertes.

SÉCURITÉ
Fixe des limites visibles, et rappelle qu’on ne touche ni champignons, ni baies, ni chenilles.'),
  ('5b63e3e3-9fea-58d0-a419-1da68fb58a85', 112, 'La salade de fruits', 'JEU', NULL, 4, 11, 10, 10, 30, 'PARTOUT', false, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Écoute', 'Réagir vite']::text[], ARRAY['Chaises ou cerceaux']::text[], 'PRÉPARATION
Un siège de moins que de joueurs, en cercle. Donne à chacun un fruit parmi trois ou quatre.

DÉROULEMENT
1. Le joueur du milieu appelle un fruit : ceux qui le portent changent de place.
2. Il essaie de s’asseoir pendant ce temps.
3. Il peut appeler deux fruits à la fois.
4. « Salade de fruits ! » : tout le monde change de place.'),
  ('5c883e76-489d-5e49-ac50-f1559e964dd8', 113, 'La chenille aveugle', 'JEU', NULL, 7, 15, 15, 8, 24, 'PARTOUT', true, ARRAY['COOPERATION']::theme_fiche[], ARRAY['Confiance', 'Communiquer', 'Écoute']::text[], ARRAY['Bandeaux', 'Plots']::text[], 'PRÉPARATION
Chaque équipe forme une file, mains sur les épaules du joueur de devant. Tous ont les yeux bandés, sauf le dernier.

DÉROULEMENT
1. Le dernier guide la chenille sans parler : une pression sur l’épaule droite pour tourner à droite, à gauche pour la gauche, les deux pour avancer.
2. Le signal passe d’épaule en épaule jusqu’à la tête.
3. La chenille doit ramasser un objet ou passer une porte de plots.
4. On change de guide après chaque parcours.

SÉCURITÉ
Marche lente, sur un terrain sans obstacle dur.'),
  ('5f124004-e03e-524a-adf4-181d1fa7eaf3', 114, 'Le voyage dans le temps', 'GRAND_JEU', NULL, 7, 14, 120, 15, 60, 'PARTOUT', true, ARRAY['DECOUVERTE', 'EXPRESSION', 'LOGIQUE']::theme_fiche[], ARRAY['Découvrir l’histoire', 'Imagination', 'Coopérer']::text[], ARRAY['Costumes simples', 'Frise en papier', 'Matériel d’épreuves']::text[], 'PRÉPARATION
Cinq époques tenues par cinq personnages. Une frise chronologique vide attend au centre.

DÉROULEMENT
1. Un savant distrait a mélangé l’histoire.
2. À chaque époque, l’équipe réalise une épreuve : peindre une main sur une paroi, écrire en hiéroglyphes, défendre un château, envoyer un télégramme, imaginer 2100.
3. Elle gagne une carte d’événement.
4. Toutes les équipes replacent ensemble les cartes dans l’ordre.
5. Une erreur se corrige avec un dernier défi commun.'),
  ('601095de-70d8-5978-a6d0-250fc885ff02', 115, 'Le tir aux buts en rafale', 'SPORTIF', NULL, 6, 14, 20, 6, 20, 'EXTERIEUR', true, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Viser', 'Vitesse', 'Encourager']::text[], ARRAY['2 ballons', '4 plots', 'Chronomètre']::text[], 'PRÉPARATION
Trace un but de 3 m sans gardien, à 8 m d’une ligne de tir. Deux équipes, deux buts.

DÉROULEMENT
1. Le premier de chaque file tire, récupère son ballon et l’apporte au suivant.
2. Chaque but réussi rapporte un point.
3. Au bout de 2 minutes, on compte.
4. À la manche suivante, on change de contrainte : pied faible, en marchant, à deux touches.

VARIANTE
Ajoute un gardien de l’équipe adverse.'),
  ('605c5789-69ef-5046-ab31-5c0f4ba7376b', 116, 'La mare aux petites bêtes', 'AUTRE', 'Découverte', 6, 14, 60, 4, 12, 'EXTERIEUR', false, ARRAY['NATURE', 'DECOUVERTE']::theme_fiche[], ARRAY['Observation', 'Respecter les animaux', 'Découvrir la nature']::text[], ARRAY['Épuisettes', 'Bacs blancs', 'Loupes', 'Guide des petites bêtes']::text[], 'PRÉPARATION
Choisis un bord peu profond et stable, avec l’accord du propriétaire.

DÉROULEMENT
1. Remplissez les bacs avec l’eau de la mare.
2. Par deux, passez l’épuisette doucement entre les plantes.
3. Versez dans le bac et observez à la loupe.
4. Dessinez un animal et comptez ses pattes.
5. Cherchez son nom.
6. Remettez tout le monde à l’eau après 10 minutes.

SÉCURITÉ
Un adulte entre les enfants et l’eau, petits groupes, enfants accroupis et jamais seuls. Mains lavées après. On ne capture pas les grenouilles ni les tritons, protégés.'),
  ('60cee82d-285e-518a-a804-eaef649c2ce4', 117, 'Le miroir à deux', 'AUTRE', 'Théâtre', 5, 17, 10, 4, 30, 'PARTOUT', false, ARRAY['EXPRESSION', 'CALME']::theme_fiche[], ARRAY['Concentration', 'Observation', 'S’accorder à l’autre']::text[], ARRAY[]::text[], 'PRÉPARATION
Les joueurs se mettent par deux, face à face, à un mètre.

DÉROULEMENT
1. L’un bouge lentement, l’autre est son reflet.
2. On échange les rôles au signal.
3. Au troisième tour, personne ne mène : les deux cherchent à bouger ensemble.
4. La moitié du groupe regarde l’autre et essaie de deviner qui mène.'),
  ('61219b27-40bb-5382-a471-8175b4acfb53', 118, 'Le chef d’orchestre des couleurs', 'JEU', NULL, 4, 9, 10, 6, 30, 'PARTOUT', false, ARRAY['SPORTIF', 'DECOUVERTE']::theme_fiche[], ARRAY['Reconnaître les couleurs', 'Écoute', 'Se dépenser']::text[], ARRAY['Cerceaux de couleur ou plots']::text[], 'PRÉPARATION
Répartis des zones de quatre couleurs dans l’espace.

DÉROULEMENT
1. Les enfants se déplacent librement entre les zones.
2. L’animateur annonce une couleur : chacun rejoint cette zone le plus vite possible.
3. Il annonce ensuite deux couleurs mélangées : le vert pour bleu et jaune. Il faut se placer dans l’une des deux zones d’origine.
4. Un enfant prend la place de l’animateur.

VARIANTE
Ajoute une façon de se déplacer à chaque annonce.'),
  ('614f134e-b5b7-58c7-afa2-0f7dac1599a9', 119, 'La grande lessive', 'SPORTIF', NULL, 5, 12, 15, 8, 24, 'EXTERIEUR', true, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Motricité fine', 'Vitesse', 'Coopérer']::text[], ARRAY['Une corde', 'Pinces à linge', 'Vêtements ou tissus']::text[], 'PRÉPARATION
Tends une corde à hauteur des enfants. Chaque équipe a une bassine de vêtements et des pinces.

DÉROULEMENT
1. Le premier court étendre un vêtement avec deux pinces.
2. Il revient toucher la main du suivant.
3. Quand tout est étendu, on fait le contraire : on décroche et on plie.
4. Le linge tombé doit être raccroché avant de continuer.

SÉCURITÉ
Signale la corde et retire-la dès la fin du jeu.'),
  ('6193d2cf-233f-500d-ae61-e7bcadfdbedb', 120, 'Le grand quiz des générations', 'VEILLEE', NULL, 9, 17, 45, 8, 60, 'PARTOUT', true, ARRAY['DECOUVERTE', 'LOGIQUE']::theme_fiche[], ARRAY['Culture générale', 'Coopérer', 'Curiosité']::text[], ARRAY['Questions', 'Ardoises', 'Chronomètre']::text[], 'PRÉPARATION
Prépare cinq thèmes de six questions. Mélange questions faciles, difficiles et drôles.

DÉROULEMENT
1. Première manche : réponses écrites sur ardoise, un point chacune.
2. Deuxième manche : l’équipe choisit la difficulté, de un à trois points.
3. Troisième manche : vrai ou faux en se déplaçant d’un côté ou de l’autre de la salle.
4. Dernière manche : chaque équipe mise une partie de ses points avant la question.

SÉCURITÉ
Vérifie chaque réponse dans une source fiable avant la soirée.'),
  ('6203924c-6ce2-5879-afd7-bde914c32f8c', 121, 'Le speed-meeting des curieux', 'JEU', NULL, 10, 17, 20, 8, 30, 'PARTOUT', false, ARRAY['DECOUVERTE', 'EXPRESSION']::theme_fiche[], ARRAY['Oser parler', 'Écoute', 'Créer du lien']::text[], ARRAY['Chaises', 'Une liste de questions', 'Chronomètre']::text[], 'PRÉPARATION
Forme deux cercles de chaises face à face. Prépare des questions légères : un endroit rêvé, un superpouvoir, une chanson honteuse.

DÉROULEMENT
1. Les duos parlent pendant une minute de la question tirée.
2. Au signal, le cercle extérieur avance d’une place.
3. Nouvelle question à chaque changement.
4. À la fin, chacun cite une chose étonnante apprise sur quelqu’un, avec son accord.'),
  ('624edc72-ace3-585d-ad30-2b3a3b6e64c9', 122, 'La veillée des jeux de société vivants', 'VEILLEE', NULL, 7, 16, 60, 10, 40, 'INTERIEUR', true, ARRAY['LOGIQUE', 'COOPERATION']::theme_fiche[], ARRAY['Stratégie', 'Mémoriser', 'Coopérer']::text[], ARRAY['Cartes', 'Craies', 'Chapeaux']::text[], 'PRÉPARATION
Prépare trois tables grandeur nature : memory humain, puissance 4 avec des chaises, bataille navale avec des enfants cachés.

DÉROULEMENT
1. Les équipes passent 15 minutes sur chaque jeu.
2. Memory humain : des duos partagent un même geste, deux joueurs doivent les retrouver.
3. Puissance 4 : on s’assoit à tour de rôle dans une grille de chaises.
4. Bataille navale : chaque équipe se place derrière un drap et annonce des cases.
5. On additionne les résultats.'),
  ('63ab6cdf-6860-5787-a223-ee0ab947f258', 123, 'Les galets peints', 'MANUEL', NULL, 4, 14, 45, 2, 20, 'PARTOUT', false, ARRAY['CREATIF', 'NATURE', 'CALME']::theme_fiche[], ARRAY['Créativité', 'Observation', 'Se concentrer']::text[], ARRAY['Galets propres', 'Peinture acrylique', 'Pinceaux fins', 'Vernis']::text[], 'PRÉPARATION
Lave et sèche les galets. Utilise des galets achetés ou ramassés là où c’est autorisé.

DÉROULEMENT
1. Observe la forme du galet : que pourrait-il devenir ?
2. Peins une couche de fond et laisse sécher.
3. Ajoute les détails avec un pinceau fin ou un cure-dent.
4. Un adulte applique le vernis dehors.
5. Utilisez les galets pour raconter une histoire ou faire un morpion.

SÉCURITÉ
Avant de ramasser des galets sur une plage, vérifie que c’est permis.'),
  ('64c36bc3-08b5-5cdc-aafe-f2fe5e39efde', 124, 'La bataille des chaussures', 'JEU', NULL, 5, 12, 10, 8, 40, 'INTERIEUR', true, ARRAY['SPORTIF', 'COOPERATION']::theme_fiche[], ARRAY['Vitesse', 'Observation', 'S’entraider']::text[], ARRAY[]::text[], 'PRÉPARATION
Tout le monde enlève ses chaussures et les met en tas au milieu. L’animateur mélange.

DÉROULEMENT
1. Deux équipes sont derrière leur ligne.
2. Au signal, chacun cherche ses deux chaussures, les met et revient.
3. Les joueurs revenus peuvent donner des indices, sans quitter la ligne.
4. La première équipe entièrement chaussée gagne.

VARIANTE
Chacun rapporte une chaussure au hasard et doit trouver son propriétaire.

SÉCURITÉ
On marche vite, on ne se jette pas sur le tas.'),
  ('65728302-df64-5c45-a410-244f0c202f7d', 125, 'Qui a changé de place ?', 'JEU', NULL, 5, 12, 10, 8, 25, 'INTERIEUR', false, ARRAY['LOGIQUE', 'CALME']::theme_fiche[], ARRAY['Observation', 'Mémoriser', 'Connaître le groupe']::text[], ARRAY[]::text[], 'PRÉPARATION
Tout le monde est assis en cercle. Un joueur regarde bien et sort de la pièce avec un animateur.

DÉROULEMENT
1. Deux enfants échangent leurs places.
2. Le joueur revient et a trois essais pour dire qui a bougé.
3. On désigne un autre observateur.
4. Pour corser le jeu, on échange aussi un accessoire entre deux joueurs.'),
  ('65f47762-6528-5b10-a956-364bd8ff1f6f', 126, 'La balle au roi', 'SPORTIF', NULL, 8, 14, 20, 12, 24, 'PARTOUT', true, ARRAY['SPORTIF', 'LOGIQUE']::theme_fiche[], ARRAY['Bluff', 'Protéger un partenaire', 'Stratégie']::text[], ARRAY['2 ballons en mousse', 'Plots']::text[], 'PRÉPARATION
Deux camps comme aux prisonniers. Chaque équipe choisit un roi et donne son nom à l’animateur en secret.

DÉROULEMENT
1. Les équipes se tirent dessus d’un camp à l’autre.
2. Un joueur touché s’assoit au bord et revient quand un de ses coéquipiers bloque un tir.
3. Si le roi est touché, l’animateur arrête la manche : l’autre équipe marque.
4. Il faut protéger son roi sans montrer qui il est.

SÉCURITÉ
Ballons en mousse, tirs sous les épaules.'),
  ('66203513-edeb-589c-a8ca-d0527dc36d28', 127, 'La voiture à élastique', 'AUTRE', 'Sciences', 8, 15, 75, 2, 20, 'INTERIEUR', false, ARRAY['DECOUVERTE', 'CREATIF', 'LOGIQUE']::theme_fiche[], ARRAY['Construire', 'Expérimenter', 'Persévérer']::text[], ARRAY['Carton', 'Bouchons', 'Pics en bois', 'Pailles', 'Élastiques', 'Ruban adhésif']::text[], 'PRÉPARATION
Montre un modèle qui roule et prépare une piste avec un mètre.

DÉROULEMENT
1. Colle deux morceaux de paille sous un rectangle de carton.
2. Glisse un pic dans chaque paille et fixe quatre bouchons percés par un adulte.
3. Attache l’élastique à l’avant et enroule-le autour de l’essieu arrière.
4. Pose la voiture et lâche.
5. Mesure la distance.
6. Change la taille des roues ou le nombre de tours.

SÉCURITÉ
Un adulte perce les bouchons et coupe la pointe des pics.'),
  ('663d5ecd-8333-5417-aa82-f53bdd2c889f', 128, 'Le cerf-volant en papier', 'MANUEL', NULL, 7, 14, 60, 2, 14, 'PARTOUT', false, ARRAY['CREATIF', 'DECOUVERTE']::theme_fiche[], ARRAY['Suivre des étapes', 'Expérimenter', 'Précision']::text[], ARRAY['Papier léger', '2 baguettes fines', 'Ruban adhésif', 'Ficelle', 'Papier crépon']::text[], 'PRÉPARATION
Pour chaque enfant : une baguette de 50 cm, une de 40 cm et une feuille en forme de losange un peu plus grande.

DÉROULEMENT
1. Croise les baguettes au tiers du haut et attache-les solidement.
2. Pose la croix sur le losange et rabats les bords avec du ruban adhésif.
3. Attache une ficelle en haut et en bas de la grande baguette, puis fixe le fil de vol dessus.
4. Ajoute une queue de 1,50 m en crépon.
5. Fais un essai dehors. S’il tourne, allonge la queue.

SÉCURITÉ
Jamais près de lignes électriques, d’une route ou par temps d’orage.'),
  ('6763b28b-f7dd-5854-a0ea-bdb52e853d7f', 129, 'Le mot secret à étages', 'JEU', NULL, 7, 15, 15, 2, 20, 'INTERIEUR', false, ARRAY['LOGIQUE', 'CALME']::theme_fiche[], ARRAY['Orthographe', 'Déduire', 'Vocabulaire']::text[], ARRAY['Ardoises ou feuilles']::text[], 'PRÉPARATION
Choisis un mot de six à neuf lettres et trace un tiret par lettre. Dessine une fusée en dix étages.

DÉROULEMENT
1. Les joueurs proposent des lettres.
2. Une bonne lettre se place partout où elle apparaît.
3. Une mauvaise lettre fait décoller un étage.
4. Le groupe cherche le mot avant le départ de la fusée.
5. Celui qui trouve choisit le mot suivant.'),
  ('683e993c-bdc3-5431-af45-b354f621df81', 130, 'Le chef d’orchestre caché', 'JEU', NULL, 6, 15, 15, 8, 30, 'PARTOUT', false, ARRAY['MUSIQUE', 'LOGIQUE']::theme_fiche[], ARRAY['Observation', 'Discrétion', 'Se synchroniser']::text[], ARRAY[]::text[], 'PRÉPARATION
Le groupe est en cercle. Un enquêteur sort.

DÉROULEMENT
1. Le groupe choisit un chef en silence.
2. L’enquêteur revient au centre.
3. Le chef lance un geste ou un rythme, et tous l’imitent aussitôt.
4. Il en change souvent, sans se faire voir.
5. L’enquêteur a trois essais pour le trouver.
6. Le chef découvert devient enquêteur.'),
  ('690a4126-76c9-5b81-a8da-b5abb878297b', 131, 'La balle chronométrée', 'JEU', NULL, 8, 17, 15, 8, 20, 'PARTOUT', false, ARRAY['COOPERATION', 'LOGIQUE']::theme_fiche[], ARRAY['Résoudre un problème', 'Coopérer', 'Tester des idées']::text[], ARRAY['Une balle', 'Chronomètre']::text[], 'PRÉPARATION
Le groupe est en cercle et choisit un ordre de passage qui touche tout le monde une fois.

DÉROULEMENT
1. On chronomètre un premier tour de balle.
2. Le groupe cherche comment aller plus vite en gardant le même ordre.
3. La balle doit être touchée par chacun, l’un après l’autre.
4. Après chaque essai, on propose une nouvelle idée.
5. Beaucoup de groupes passent de 30 secondes à moins de 3.'),
  ('69fa40ff-a0d8-5eda-a9c9-22db1e7626b9', 132, 'Le petit orchestre', 'AUTRE', 'Musique', 3, 7, 20, 4, 16, 'PARTOUT', false, ARRAY['MUSIQUE']::theme_fiche[], ARRAY['Découvrir les sons', 'Écoute', 'Rythme']::text[], ARRAY['Maracas', 'Tambourins', 'Grelots', 'Triangles']::text[], 'PRÉPARATION
Pose les instruments au centre et présente-les un par un.

DÉROULEMENT
1. Chaque enfant essaie un instrument, puis le repose.
2. Le chef lève les mains : on joue fort. Il les baisse : on joue doucement. Il ferme les poings : silence.
3. On joue la pluie, l’orage, puis le soleil.
4. Les enfants prennent la place du chef.
5. On échange les instruments.'),
  ('6ace12fe-7a80-58cc-a4cd-07ab394d0383', 133, 'Le tir à la corde', 'SPORTIF', NULL, 7, 16, 15, 8, 24, 'EXTERIEUR', true, ARRAY['SPORTIF', 'COOPERATION']::theme_fiche[], ARRAY['Se synchroniser', 'Esprit d’équipe', 'Force']::text[], ARRAY['Une grosse corde', 'Un foulard', 'Craies']::text[], 'PRÉPARATION
Équilibre les équipes. Marque le milieu de la corde avec un foulard et trace deux lignes au sol, à 2 m de part et d’autre.

DÉROULEMENT
1. Les équipes prennent la corde à deux mains et la tendent sans tirer.
2. Au signal, elles tirent ensemble.
3. La manche est gagnée quand le foulard passe la ligne.
4. On joue en deux manches gagnantes et on change de côté.

SÉCURITÉ
On n’enroule jamais la corde autour de la main, du bras ou de la taille. Au coup de sifflet, on arrête de tirer sans lâcher d’un coup.'),
  ('6c0fae92-8115-5882-a4a2-1ee59c233090', 134, 'L’histoire à relais', 'AUTRE', 'Écriture', 7, 16, 25, 4, 24, 'INTERIEUR', false, ARRAY['EXPRESSION', 'COOPERATION', 'CALME']::theme_fiche[], ARRAY['Imagination', 'Écoute', 'Écrire à plusieurs']::text[], ARRAY['Feuilles', 'Crayons']::text[], 'PRÉPARATION
Chaque participant reçoit une feuille.

DÉROULEMENT
1. Chacun écrit le début d’une histoire en deux phrases.
2. Il passe sa feuille à son voisin, qui lit et ajoute deux phrases.
3. Avant le dernier tour, annonce qu’il faut écrire la fin.
4. Chacun récupère sa feuille et lit l’histoire s’il en a envie.

VARIANTE
On plie la feuille pour ne montrer que la dernière phrase : l’histoire devient absurde.'),
  ('6c57e67b-f1c3-5970-aced-266f3e2225b2', 135, 'Le trésor du dragon', 'JEU', NULL, 5, 10, 15, 8, 20, 'PARTOUT', false, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Se déplacer sans bruit', 'Oser', 'Stratégie']::text[], ARRAY['Foulards ou petits objets', 'Un cerceau']::text[], 'PRÉPARATION
Un dragon se tient debout au milieu, les pieds près d’un cerceau qui contient dix objets. Les autres se placent en grand cercle autour.

DÉROULEMENT
1. Les joueurs tentent de voler un objet à la fois sans être touchés.
2. Le dragon peut tourner autour de son trésor mais pas s’en éloigner de plus d’un pas.
3. Un joueur touché retourne au grand cercle et compte jusqu’à dix.
4. Quand le trésor est vide, on change de dragon.

VARIANTE
Le dragon a les yeux bandés et reste assis : il touche ceux qu’il entend.'),
  ('6db1010c-b31d-59aa-a30b-890c270fa441', 136, 'Dauphins contre méduses', 'SPORTIF', NULL, 6, 12, 20, 10, 30, 'PARTOUT', true, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Viser', 'Esquiver']::text[], ARRAY['3 ballons en mousse', 'Plots']::text[], 'PRÉPARATION
Une équipe, les méduses, se place des deux côtés d’un couloir de 6 m. Les dauphins doivent le traverser.

DÉROULEMENT
1. Les dauphins traversent le couloir par groupes.
2. Les méduses, qui restent en dehors, font rouler ou lancent les ballons pour les toucher sous la taille.
3. Chaque dauphin arrivé sans être touché rapporte un point.
4. Après trois traversées, on échange les rôles et on compare.

SÉCURITÉ
Ballons en mousse uniquement, tirs vers les jambes.'),
  ('6e31515d-cbba-5c83-ae52-1742e359d69c', 137, 'La ville en cartons', 'MANUEL', NULL, 5, 13, 90, 6, 30, 'INTERIEUR', false, ARRAY['CREATIF', 'COOPERATION']::theme_fiche[], ARRAY['Coopérer', 'Imagination', 'Construire']::text[], ARRAY['Boîtes en carton', 'Peinture', 'Ruban adhésif', 'Papier', 'Petites voitures']::text[], 'PRÉPARATION
Rassemble des boîtes de toutes tailles et une grande bâche au sol.

DÉROULEMENT
1. Le groupe liste ce qu’il faut dans une ville : maisons, école, parc, hôpital.
2. Chaque équipe construit un quartier.
3. On trace les routes entre les quartiers.
4. On ajoute panneaux, arbres et habitants.
5. Les enfants décident ensemble des règles de leur ville.
6. La ville sert de terrain de jeu toute la semaine.

SÉCURITÉ
Le cutter est réservé aux adultes.'),
  ('6e72cee0-3aed-5219-aa10-f1abe4c03c70', 138, 'La gamelle', 'JEU', NULL, 7, 14, 30, 8, 20, 'EXTERIEUR', false, ARRAY['SPORTIF', 'LOGIQUE']::theme_fiche[], ARRAY['Discrétion', 'Stratégie', 'S’entraider']::text[], ARRAY['Une boîte sans bord coupant ou un ballon']::text[], 'PRÉPARATION
Pose la gamelle au centre d’un cercle tracé au sol. Choisis un gardien.

DÉROULEMENT
1. Un joueur envoie la gamelle au loin d’un coup de pied : tout le monde se cache pendant que le gardien va la chercher et la remet en place à reculons.
2. Quand le gardien voit un joueur, il l’annonce et touche la gamelle. Ce joueur est prisonnier, près du cercle.
3. Un joueur libre peut délivrer tous les prisonniers en renvoyant la gamelle du pied.
4. Le gardien gagne quand tout le monde est pris.

SÉCURITÉ
Vérifie les bords de la boîte et que personne ne se trouve dans l’axe du tir. Un ballon mou convient aussi.'),
  ('6ee7ea1e-66fa-5c3c-a004-a62e86189d57', 139, 'La sardine', 'JEU', NULL, 7, 14, 20, 8, 20, 'PARTOUT', false, ARRAY['COOPERATION']::theme_fiche[], ARRAY['Discrétion', 'Observation', 'Créer du lien']::text[], ARRAY[]::text[], 'PRÉPARATION
Fixe les limites et repère les endroits interdits. C’est un cache-cache à l’envers.

DÉROULEMENT
1. Un seul joueur se cache pendant que tous les autres comptent jusqu’à cinquante.
2. Chacun part à sa recherche, seul et en silence.
3. Quand on le trouve, on attend de ne pas être vu et on se cache avec lui.
4. Le dernier à trouver la boîte de sardines devient la prochaine sardine.

SÉCURITÉ
Interdis les placards, les coffres, les locaux techniques et toute cachette qui se ferme.'),
  ('70b7fb66-f41e-5c6e-a0b0-986d42193632', 140, 'Le relais déguisé', 'SPORTIF', NULL, 5, 13, 15, 8, 24, 'PARTOUT', true, ARRAY['SPORTIF', 'EXPRESSION']::theme_fiche[], ARRAY['Vitesse', 'Esprit d’équipe', 'S’amuser ensemble']::text[], ARRAY['Vêtements larges', 'Chapeaux', 'Plots']::text[], 'PRÉPARATION
Place devant chaque équipe un sac avec les mêmes vêtements : chapeau, grand pull, écharpe, gants.

DÉROULEMENT
1. Le premier enfile tout, court jusqu’au plot et revient.
2. Il se déshabille, et le suivant enfile les vêtements à son tour, avec l’aide des autres.
3. La première équipe qui a fait passer tout le monde gagne.
4. Finis par une photo de groupe ou un défilé.

SÉCURITÉ
Évite les vêtements qui traînent au sol. L’écharpe se pose sur les épaules sans tour de cou.'),
  ('7111923c-bf40-54b1-ab18-42feedb1a69b', 141, 'Le kin-ball en version loisirs', 'SPORTIF', NULL, 8, 16, 30, 12, 12, 'PARTOUT', true, ARRAY['SPORTIF', 'COOPERATION']::theme_fiche[], ARRAY['Coopérer', 'Réagir vite', 'Écoute']::text[], ARRAY['Un ballon géant léger', 'Chasubles de 3 couleurs']::text[], 'PRÉPARATION
Trois équipes de quatre joueurs, chacune avec sa couleur.

DÉROULEMENT
1. Trois joueurs soutiennent le ballon, le quatrième frappe après avoir annoncé la couleur d’une autre équipe.
2. L’équipe appelée doit attraper le ballon avant qu’il touche le sol.
3. Si elle échoue, les deux autres équipes marquent un point.
4. Elle relance ensuite en appelant une autre couleur.

SÉCURITÉ
Le ballon se frappe vers le haut ou à l’horizontale, jamais vers le sol ni sur une personne proche.'),
  ('714fda33-d830-5d83-a427-f013ac120547', 142, 'Le parcours guidé en duo', 'JEU', NULL, 6, 15, 20, 6, 24, 'PARTOUT', false, ARRAY['COOPERATION']::theme_fiche[], ARRAY['Confiance', 'Communiquer clairement', 'Écoute']::text[], ARRAY['Bandeaux', 'Plots', 'Cordes']::text[], 'PRÉPARATION
Dispose des obstacles mous sur un parcours court.

DÉROULEMENT
1. Un joueur a les yeux bandés, l’autre le guide.
2. Premier passage : le guide donne le bras.
3. Deuxième passage : il guide seulement à la voix.
4. On échange les rôles.
5. Chacun dit à son partenaire ce qui l’a rassuré.

SÉCURITÉ
Le guide ne fait jamais de farce. Le joueur peut enlever son bandeau à tout moment.'),
  ('71611ed2-0a8b-5ac8-a213-42579624b7a8', 143, 'La toile des prénoms', 'JEU', NULL, 6, 17, 15, 8, 25, 'PARTOUT', false, ARRAY['COOPERATION', 'DECOUVERTE']::theme_fiche[], ARRAY['Apprendre les prénoms', 'Créer du lien', 'Écoute']::text[], ARRAY['Une pelote de laine']::text[], 'PRÉPARATION
Le groupe se met en cercle.

DÉROULEMENT
1. Le premier dit son prénom et une chose qu’il aime, garde le bout de la laine et lance la pelote à quelqu’un.
2. Chacun fait de même, en tenant toujours son fil.
3. Quand tout le monde est relié, observez la toile : que se passe-t-il si une personne lâche ?
4. Pour rembobiner, chacun renvoie la pelote en redisant le prénom de celui à qui il l’envoie.'),
  ('725559f6-51d0-50bb-ad25-894975ec0184', 144, 'Le reporter imaginaire', 'AUTRE', 'Expression orale', 8, 16, 40, 4, 24, 'PARTOUT', true, ARRAY['EXPRESSION', 'DECOUVERTE']::theme_fiche[], ARRAY['Prendre la parole', 'Écoute', 'Poser des questions']::text[], ARRAY['Un faux micro', 'Carnets', 'Crayons']::text[], 'PRÉPARATION
Forme des duos : un journaliste et un témoin.

DÉROULEMENT
1. Tire un événement au sort : un nuage volé, une pluie de chaussettes.
2. Le journaliste prépare cinq questions pendant 5 minutes.
3. Le témoin invente les réponses sans se contredire.
4. L’interview dure 2 minutes devant le groupe.
5. Le public pose une dernière question.
6. On échange les rôles.'),
  ('72c9fb13-a248-5cb0-a6c8-b29b05ded2c4', 145, 'Les chauves-souris et les papillons', 'JEU', NULL, 6, 13, 15, 10, 30, 'EXTERIEUR', false, ARRAY['NATURE', 'SPORTIF']::theme_fiche[], ARRAY['Écoute', 'Se repérer dans l’espace', 'Découvrir les animaux']::text[], ARRAY['Un bandeau']::text[], 'PRÉPARATION
Le groupe forme un cercle : c’est la grotte. Explique que la chauve-souris se repère grâce à l’écho.

DÉROULEMENT
1. Une chauve-souris aux yeux bandés entre dans le cercle avec trois papillons.
2. Quand elle dit « Bip ! », les papillons doivent répondre « Bip ! ».
3. Elle se déplace en écoutant et essaie de les toucher.
4. Le cercle l’arrête doucement si elle s’approche du bord.
5. On change les rôles.

SÉCURITÉ
La chauve-souris marche, les bras devant elle.'),
  ('73b3e24b-b622-5d11-a803-5b9512f1254f', 146, 'L’épervier', 'SPORTIF', NULL, 6, 14, 15, 10, 40, 'EXTERIEUR', false, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Se dépenser', 'Esquiver', 'Respecter des règles']::text[], ARRAY['Plots', 'Chasubles']::text[], 'PRÉPARATION
Trace un terrain d’environ 20 m sur 15 m avec une zone refuge à chaque bout. Désigne un épervier, qui se place au milieu.

DÉROULEMENT
1. Tous les joueurs se rangent dans le même refuge.
2. L’épervier crie « Épervier, sortez ! » : tout le monde doit traverser jusqu’au refuge d’en face.
3. Un joueur touché par l’épervier devient épervier à son tour et reste au milieu.
4. On recommence dans l’autre sens. Le dernier joueur non touché gagne et devient le prochain épervier.

VARIANTE
Épervier-chaîne : les éperviers se tiennent par la main, et seuls les deux joueurs aux extrémités peuvent toucher.

SÉCURITÉ
On touche avec la main ouverte, dans le dos ou sur le bras. Laisse au moins 3 m libres derrière chaque refuge.'),
  ('748aff7b-42c2-5cf7-a128-4f8114b48483', 147, 'Les pizzas visages', 'AUTRE', 'Cuisine', 5, 15, 75, 3, 18, 'INTERIEUR', false, ARRAY['CREATIF', 'DECOUVERTE']::theme_fiche[], ARRAY['Suivre une recette', 'Créativité', 'Partager un repas']::text[], ARRAY['Farine', 'Levure de boulanger', 'Eau tiède', 'Sauce tomate', 'Fromage', 'Légumes', 'Four']::text[], 'PRÉPARATION
Note les allergies. Prévois 250 g de farine, 15 cl d’eau, 5 g de levure sèche, 1 cuillère d’huile et une pincée de sel pour quatre petites pizzas.

DÉROULEMENT
1. Mélangez, puis pétrissez 8 minutes.
2. Laissez gonfler 30 à 45 minutes sous un linge.
3. Étalez une petite pizza par enfant.
4. Dessinez un visage avec les légumes et le fromage.
5. Un adulte enfourne à 220 °C pendant 10 à 12 minutes.
6. Mangez ensemble quand c’est tiède.

SÉCURITÉ
Mains lavées, cheveux attachés, four réservé aux adultes. Garde les produits frais au réfrigérateur jusqu’à l’utilisation.'),
  ('7535a985-9daf-5aea-a023-96bfc97f1684', 148, 'Les tampons en pomme de terre', 'MANUEL', NULL, 4, 10, 40, 2, 16, 'INTERIEUR', false, ARRAY['CREATIF']::theme_fiche[], ARRAY['Découvrir l’impression', 'Répéter un motif', 'Créativité']::text[], ARRAY['Pommes de terre', 'Peinture', 'Assiettes', 'Papier ou tissu', 'Couteau pour adulte']::text[], 'PRÉPARATION
Un adulte coupe les pommes de terre en deux et taille les formes en relief, puis les essuie.

DÉROULEMENT
1. Pose le tampon dans une fine couche de peinture.
2. Fais un essai sur une feuille de brouillon.
3. Compose un motif qui se répète.
4. Superpose une seconde couleur quand la première est sèche.
5. Utilise le papier comme emballage cadeau.

SÉCURITÉ
Les couteaux restent hors de portée des enfants.'),
  ('75663b32-d3d9-507b-ac99-0441bc83a306', 149, 'Bonjour, monsieur le jardinier', 'JEU', NULL, 3, 6, 15, 4, 20, 'PARTOUT', false, ARRAY['EXPRESSION', 'NATURE', 'CALME']::theme_fiche[], ARRAY['Imagination', 'Écoute', 'S’exprimer avec son corps']::text[], ARRAY[]::text[], 'PRÉPARATION
Les enfants s’accroupissent, tout petits.

DÉROULEMENT
1. Chaque enfant est une graine sous la terre.
2. Le jardinier arrose : les doigts bougent.
3. Le soleil arrive : la tige pousse, les bras s’ouvrent.
4. Le vent souffle : on se balance sans tomber.
5. La nuit vient et les fleurs se referment.
6. Chacun dit quelle plante il était.'),
  ('7611b988-3fec-550d-a872-d296978db473', 150, 'Les fleurs qui boivent des couleurs', 'AUTRE', 'Sciences', 4, 10, 30, 2, 24, 'INTERIEUR', false, ARRAY['DECOUVERTE', 'NATURE']::theme_fiche[], ARRAY['Observation', 'Patience', 'Comprendre la nature']::text[], ARRAY['Fleurs blanches', 'Verres', 'Colorant alimentaire', 'Eau', 'Ciseaux']::text[], 'PRÉPARATION
Achète des œillets blancs ou utilise des branches de céleri.

DÉROULEMENT
1. Remplis quatre verres d’eau et ajoute beaucoup de colorant.
2. Un adulte recoupe les tiges en biais.
3. Place une fleur par couleur et une dans l’eau claire.
4. Dessine ce que tu penses voir demain.
5. Observe après 2 heures, puis le lendemain.
6. Coupe la tige : où est passée la couleur ?'),
  ('774f69b4-8bff-57fa-af41-2e3c324eb72d', 151, 'Le ballon qui compte', 'SPORTIF', NULL, 7, 13, 20, 10, 20, 'PARTOUT', true, ARRAY['SPORTIF', 'LOGIQUE']::theme_fiche[], ARRAY['Calcul rapide', 'Se démarquer']::text[], ARRAY['Un ballon', 'Cartes numérotées', 'Chasubles']::text[], 'PRÉPARATION
Accroche un numéro de 1 à 9 dans le dos ou sur le ventre de chaque joueur, dans les deux équipes.

DÉROULEMENT
1. Les équipes jouent à se faire des passes.
2. À chaque passe, on ajoute le numéro du receveur au total.
3. Le ballon perdu remet le total à zéro et passe à l’autre équipe.
4. L’équipe qui atteint exactement 30 marque un point ; si elle dépasse, elle rend le ballon.

VARIANTE
Avec les plus grands, multiplie par deux chaque passe à rebond.'),
  ('78c6900a-98eb-5d8f-a1f5-4eee61240ebc', 152, 'Le concours de grimaces et d’imitations', 'VEILLEE', NULL, 5, 13, 25, 6, 40, 'PARTOUT', false, ARRAY['EXPRESSION']::theme_fiche[], ARRAY['Oser', 'Rire ensemble', 'S’exprimer avec son corps']::text[], ARRAY['Cartes d’imitation', 'Un cadre en carton']::text[], 'PRÉPARATION
Découpe un grand cadre dans du carton.

DÉROULEMENT
1. Chacun passe derrière le cadre et tire une carte : citron, robot fatigué, poisson surpris.
2. Le public devine l’imitation.
3. À deux, on se regarde dans les yeux : le premier qui rit laisse sa place.
4. Termine par un portrait de groupe où tout le monde fait la même grimace.

SÉCURITÉ
On n’imite jamais une personne présente pour se moquer.'),
  ('79beb731-11b3-5864-a634-78197f96c723', 153, 'Le grand bilan aux étoiles', 'VEILLEE', NULL, 8, 17, 40, 6, 40, 'PARTOUT', false, ARRAY['EXPRESSION', 'CALME']::theme_fiche[], ARRAY['Partager ses souvenirs', 'Écoute', 'Remercier']::text[], ARRAY['Étoiles en papier', 'Crayons', 'Pinces à linge', 'Une ficelle']::text[], 'PRÉPARATION
Tends une ficelle et prépare trois étoiles par personne.

DÉROULEMENT
1. Sur la première étoile, chacun écrit un beau souvenir.
2. Sur la deuxième, un merci à quelqu’un du groupe.
3. Sur la troisième, ce qu’il veut emporter avec lui.
4. Ceux qui veulent lisent une étoile, puis l’accrochent.
5. Le ciel reste affiché jusqu’au départ, et chacun reprend ses étoiles.

SÉCURITÉ
Lis discrètement les étoiles avant de les accrocher : aucun message blessant.'),
  ('79c07e84-d06e-5124-a3b0-189b2388301f', 154, 'Le relais dessiné', 'JEU', NULL, 6, 13, 20, 8, 24, 'PARTOUT', true, ARRAY['CREATIF', 'COOPERATION']::theme_fiche[], ARRAY['Observation', 'Coopérer', 'Mémoriser']::text[], ARRAY['Feuilles', 'Feutres', 'Un dessin modèle']::text[], 'PRÉPARATION
Cache un dessin simple à 10 m des équipes. Chaque équipe a une feuille et des feutres.

DÉROULEMENT
1. Un joueur court regarder le modèle pendant 10 secondes.
2. Il revient et dessine une seule partie.
3. Le suivant part à son tour et complète.
4. Après 10 minutes, on compare les dessins au modèle : un point par détail exact.

VARIANTE
Le joueur qui a vu ne dessine pas : il décrit, et un coéquipier dessine.'),
  ('7a5ce736-3871-5fa5-aa65-23786842a3f3', 155, 'Les défis d’une minute', 'JEU', NULL, 7, 16, 30, 6, 30, 'INTERIEUR', true, ARRAY['SPORTIF', 'COOPERATION']::theme_fiche[], ARRAY['Précision', 'Garder son calme', 'Encourager']::text[], ARRAY['Gobelets', 'Pailles', 'Balles de ping-pong', 'Pâtes sèches', 'Chronomètre']::text[], 'PRÉPARATION
Prépare cinq tables de défis. Écris la consigne sur chaque table.

DÉROULEMENT
1. Chaque défi dure une minute : empiler et désempiler dix gobelets, déplacer des pâtes avec une paille en papier, faire rebondir une balle dans un verre, trier des objets d’une main, faire tenir six écrous en tour.
2. Les équipes désignent un joueur différent à chaque table.
3. Un défi réussi vaut trois points, à moitié réussi un point.
4. Laisse l’équipe choisir son défi final.

SÉCURITÉ
Une paille par personne. Pas d’écrous ni de billes avec les moins de 6 ans.'),
  ('7aadbf81-a257-5738-a37a-f06607588afd', 156, 'Le tableau à six mains', 'AUTRE', 'Arts plastiques', 5, 14, 30, 3, 24, 'INTERIEUR', false, ARRAY['CREATIF', 'COOPERATION']::theme_fiche[], ARRAY['Créativité', 'Coopérer', 'Accepter les idées des autres']::text[], ARRAY['Grandes feuilles', 'Feutres', 'Musique']::text[], 'PRÉPARATION
Une grande feuille et trois à cinq enfants par table.

DÉROULEMENT
1. Chacun commence un dessin devant lui.
2. Quand la musique s’arrête, tout le monde se décale d’une place.
3. On continue le dessin de l’autre sans l’effacer ni le recouvrir.
4. Après cinq tours, chacun retrouve son dessin transformé.
5. Le groupe donne un titre à la feuille.'),
  ('7c7f20a0-0447-5c76-a048-21d7ad6e80fe', 157, 'Le relais des foulards volés', 'SPORTIF', NULL, 8, 15, 20, 10, 24, 'EXTERIEUR', true, ARRAY['SPORTIF', 'LOGIQUE']::theme_fiche[], ARRAY['Stratégie', 'Vitesse', 'Esprit d’équipe']::text[], ARRAY['Foulards', 'Plots']::text[], 'PRÉPARATION
Deux camps face à face, à 20 m. Au fond de chaque camp, aligne cinq foulards. Trace une ligne au milieu.

DÉROULEMENT
1. Chaque équipe veut rapporter les foulards adverses dans son camp, un par un.
2. Dans le camp adverse, un joueur touché reste sur place, assis.
3. Un coéquipier le délivre en lui tapant dans la main : tous deux rentrent alors sans pouvoir être touchés ni prendre de foulard.
4. La première équipe qui a tous les foulards gagne.

SÉCURITÉ
Interdis de rester planté devant ses foulards : le gardien se tient à 2 m.'),
  ('7cbd53ba-b885-5f7a-a3cb-afc99b9c8e86', 158, 'Le jeu de l’oie géant', 'GRAND_JEU', NULL, 5, 12, 75, 10, 40, 'PARTOUT', true, ARRAY['DECOUVERTE', 'COOPERATION']::theme_fiche[], ARRAY['Esprit d’équipe', 'Patience', 'Relever des défis']::text[], ARRAY['30 cases numérotées', 'Un gros dé', 'Cartes défis']::text[], 'PRÉPARATION
Dispose trente cases en spirale. Marque des cases spéciales : pont, puits, oie, prison.

DÉROULEMENT
1. Chaque équipe lance le dé et avance d’autant de cases.
2. Sur la case, elle réalise le défi : mime, chanson, question, adresse.
3. Défi réussi : elle reste. Défi raté : elle recule de deux cases.
4. L’oie double le lancer, le puits fait attendre qu’une autre équipe passe.
5. Il faut tomber juste sur la dernière case.

VARIANTE
Toutes les équipes jouent en même temps, avec un animateur chacune, pour éviter l’attente.'),
  ('7d8a7a71-cbe9-561a-ae5a-97cc2e418941', 159, 'Le hall des records', 'VEILLEE', NULL, 7, 15, 50, 10, 50, 'INTERIEUR', false, ARRAY['SPORTIF', 'COOPERATION']::theme_fiche[], ARRAY['Se dépasser', 'Encourager', 'S’amuser ensemble']::text[], ARRAY['Chronomètre', 'Gobelets', 'Chaussettes', 'Tableau']::text[], 'PRÉPARATION
Prépare une affiche des records avec dix lignes vides.

DÉROULEMENT
1. Le groupe choisit dix records à établir : garder l’équilibre sur un pied, empiler des gobelets, dire l’alphabet à l’envers, enfiler des chaussettes.
2. Chacun tente ceux qu’il veut.
3. Le nom du détenteur est écrit sur l’affiche.
4. Tout le monde essaie ensuite un record collectif.
5. L’affiche reste ouverte pendant le séjour.

SÉCURITÉ
Refuse les records qui consistent à manger vite, retenir sa respiration ou supporter la douleur.'),
  ('7db6c901-b5dc-5ccf-a43e-c3039dcc34d7', 160, 'Le lancer d’éponges au portrait', 'JEU', NULL, 4, 14, 25, 4, 30, 'EXTERIEUR', true, ARRAY['SPORTIF', 'CREATIF']::theme_fiche[], ARRAY['Viser', 'Créativité', 'Se rafraîchir']::text[], ARRAY['Éponges', 'Craies', 'Seaux', 'Un mur']::text[], 'PRÉPARATION
Les enfants dessinent à la craie de grands personnages imaginaires sur un mur ou au sol.

DÉROULEMENT
1. Chaque équipe reçoit un seau et trois éponges.
2. Depuis la ligne, elle vise le portrait de l’autre équipe.
3. Chaque impact efface un morceau.
4. La première équipe qui fait disparaître le nez, les yeux et la bouche a gagné.
5. On dessine tous ensemble un nouveau portrait à la place.

SÉCURITÉ
Mur sans fenêtre ni prise électrique. On ne lance pas vers les personnes.'),
  ('7e736740-4c6f-5477-aed4-c70625a17d7f', 161, 'Les attrape-rêves', 'MANUEL', NULL, 7, 15, 60, 2, 16, 'INTERIEUR', false, ARRAY['CREATIF', 'CALME']::theme_fiche[], ARRAY['Patience', 'Motricité fine', 'Découvrir une tradition']::text[], ARRAY['Cercles en bois ou en carton', 'Laine', 'Perles', 'Plumes', 'Ciseaux']::text[], 'PRÉPARATION
Raconte d’abord l’origine de cet objet, lié au peuple ojibwé d’Amérique du Nord.

DÉROULEMENT
1. Entoure le cercle de laine.
2. Attache un fil et fais huit boucles régulières autour du cercle.
3. Au tour suivant, passe le fil au milieu de chaque boucle du tour précédent.
4. Glisse une perle quand tu veux.
5. Arrête en laissant un petit trou au centre.
6. Accroche trois fils avec des perles et des plumes.'),
  ('7eecb7e8-6822-5584-a379-837321a88759', 162, 'Les chaises musicales coopératives', 'JEU', NULL, 4, 12, 15, 6, 20, 'INTERIEUR', false, ARRAY['MUSIQUE', 'COOPERATION']::theme_fiche[], ARRAY['Coopérer', 'S’entraider', 'Écoute']::text[], ARRAY['Chaises solides ou cerceaux', 'Enceinte']::text[], 'PRÉPARATION
Place des cerceaux ou des chaises stables, un par enfant.

DÉROULEMENT
1. Tout le monde danse autour pendant la musique.
2. À l’arrêt, chacun trouve une place.
3. On enlève une place, mais personne n’est éliminé : on se serre, on partage.
4. Jusqu’à combien de places le groupe peut-il descendre ?

SÉCURITÉ
Préfère les cerceaux au sol avec les petits : personne ne monte debout sur une chaise.'),
  ('80236382-a4b9-5d9b-afb8-ff8b3ff155cc', 163, 'Le retournement du drap', 'JEU', NULL, 8, 17, 15, 6, 16, 'PARTOUT', false, ARRAY['COOPERATION', 'LOGIQUE']::theme_fiche[], ARRAY['Coopérer', 'Résoudre un problème', 'Communiquer']::text[], ARRAY['Un drap ou une bâche']::text[], 'PRÉPARATION
Étale le drap. Tout le groupe se tient dessus et occupe au plus les deux tiers de la surface.

DÉROULEMENT
1. Il faut retourner le drap entièrement sans que personne mette un pied par terre.
2. Laisse deux minutes pour réfléchir ensemble.
3. Un pied au sol oblige à recommencer.
4. Après la réussite, on rejoue avec le drap plié un peu plus petit.

SÉCURITÉ
On ne porte personne sur les épaules.'),
  ('802a2b6d-8ed9-55de-ae89-55c818867b74', 164, 'La station météo', 'AUTRE', 'Sciences', 7, 14, 60, 4, 20, 'PARTOUT', false, ARRAY['DECOUVERTE', 'NATURE', 'CREATIF']::theme_fiche[], ARRAY['Mesurer', 'Expérimenter', 'Suivre dans le temps']::text[], ARRAY['Bouteilles', 'Règle', 'Thermomètre', 'Paille', 'Papier', 'Punaise']::text[], 'PRÉPARATION
Choisis un endroit dégagé pour l’installation.

DÉROULEMENT
1. Pluviomètre : coupe le haut d’une bouteille, retourne-le comme un entonnoir et ajoute une règle.
2. Girouette : une flèche en carton sur une paille, qui tourne autour d’une punaise plantée dans un crayon.
3. Installez le thermomètre à l’ombre.
4. Chaque matin, une équipe relève les mesures.
5. Elle annonce sa prévision, et on vérifie le soir.

SÉCURITÉ
Un adulte coupe la bouteille et plante la punaise.'),
  ('80ef8b3b-4528-5ede-a224-6887db25f50e', 165, 'Le bingo des rencontres', 'JEU', NULL, 7, 17, 20, 12, 40, 'PARTOUT', false, ARRAY['DECOUVERTE']::theme_fiche[], ARRAY['Créer du lien', 'Oser parler', 'Découvrir les autres']::text[], ARRAY['Feuilles', 'Crayons']::text[], 'PRÉPARATION
Prépare une grille de neuf cases avec des phrases : « a un animal », « sait nager », « est né en hiver », « parle deux langues ».

DÉROULEMENT
1. Chacun se promène et pose des questions.
2. Quand quelqu’un correspond à une case, il y écrit son prénom.
3. On ne peut avoir le même prénom qu’une fois.
4. Le premier qui remplit une ligne crie « Bingo ! » et présente les personnes de sa ligne.

VARIANTE
Les enfants inventent les cases avant de jouer.

SÉCURITÉ
Choisis des phrases qui ne touchent ni à l’argent, ni à la santé, ni à la famille.'),
  ('8113dc4d-1d0a-5721-a4b6-40ae6eb69bdf', 166, 'Le karaoké des équipes', 'AUTRE', 'Musique', 7, 17, 50, 8, 50, 'INTERIEUR', true, ARRAY['MUSIQUE', 'EXPRESSION']::theme_fiche[], ARRAY['Oser', 'Encourager', 'Chanter ensemble']::text[], ARRAY['Enceinte', 'Micro', 'Paroles affichées']::text[], 'PRÉPARATION
Le groupe propose des chansons, et tu vérifies les paroles.

DÉROULEMENT
1. On chante toujours à deux ou plus.
2. Chaque équipe tire un style : murmure, opéra, robot, dessin animé.
3. Le public choisit un mot à remplacer dans le refrain.
4. Chaque équipe reçoit un prix différent.
5. Tout le monde chante la dernière chanson.'),
  ('811ffdd7-02ad-565d-a931-0bb4136df5af', 167, 'La chaîne magnétique', 'JEU', NULL, 6, 13, 10, 10, 30, 'PARTOUT', false, ARRAY['SPORTIF', 'COOPERATION']::theme_fiche[], ARRAY['Coopérer', 'Courir ensemble']::text[], ARRAY[]::text[], 'PRÉPARATION
Délimite un terrain assez petit : 15 m sur 15 m pour vingt joueurs.

DÉROULEMENT
1. Un joueur est l’aimant et cherche à toucher les autres.
2. Chaque joueur touché lui donne la main et court avec lui.
3. Quand la chaîne atteint quatre joueurs, elle se coupe en deux chaînes de deux.
4. Le jeu s’arrête quand tout le monde est attrapé.

SÉCURITÉ
Si la chaîne se casse, ses touches ne comptent pas : cela évite de tirer sur les bras.'),
  ('8349ed41-30c6-545d-ab69-317827f9a06f', 168, 'Le bâton qui descend', 'JEU', NULL, 8, 17, 10, 6, 14, 'PARTOUT', false, ARRAY['COOPERATION']::theme_fiche[], ARRAY['Coopérer', 'Écoute', 'Garder son calme']::text[], ARRAY['Un bâton léger et long']::text[], 'PRÉPARATION
Deux rangées face à face, index tendus à hauteur de poitrine. Pose le bâton sur tous les doigts.

DÉROULEMENT
1. Le groupe doit poser le bâton par terre.
2. Chaque index doit toujours toucher le bâton, sans jamais l’attraper ni le crocheter.
3. Si un doigt décolle, on recommence.
4. Le bâton a tendance à monter : laisse le groupe chercher pourquoi.
5. Discutez ensuite de ce qui a débloqué la situation.'),
  ('84de8f77-5586-5f2e-aa3f-34cb7a53029e', 169, 'Les sculptures de fil', 'MANUEL', NULL, 8, 16, 50, 2, 16, 'INTERIEUR', false, ARRAY['CREATIF']::theme_fiche[], ARRAY['Observation', 'Créativité', 'Précision']::text[], ARRAY['Fil d’aluminium souple', 'Pince', 'Socle en bois ou bouchon', 'Photos']::text[], 'PRÉPARATION
Utilise du fil de 1 à 2 mm, facile à plier à la main. Coupe des longueurs de 1 m.

DÉROULEMENT
1. Dessine un objet sans lever le crayon.
2. Plie le fil en suivant ton trait.
3. Donne du volume en écartant certaines parties.
4. Entortille les bouts et replie les pointes.
5. Fixe la sculpture sur son socle.
6. Éclaire-la et dessine son ombre.

SÉCURITÉ
Porte des lunettes pour couper le fil et replie toujours les extrémités.'),
  ('8548bd81-8702-52c0-a415-9d028a565fc2', 170, 'La course aux additions', 'JEU', NULL, 7, 13, 20, 4, 30, 'INTERIEUR', true, ARRAY['LOGIQUE', 'SPORTIF']::theme_fiche[], ARRAY['Calcul mental', 'Vitesse', 'Coopérer']::text[], ARRAY['Cartes numérotées de 1 à 20', 'Chronomètre']::text[], 'PRÉPARATION
Étale les cartes, faces visibles, à 5 m des équipes.

DÉROULEMENT
1. L’animateur annonce un total.
2. Deux joueurs par équipe courent choisir des cartes qui font ce total.
3. L’équipe vérifie avant de lever la main.
4. Total juste avec deux cartes : un point. Avec trois cartes : deux points.
5. Ajoutez la soustraction au deuxième tour.'),
  ('87ecfa31-f99e-5520-a3f7-ced42c4f3911', 171, 'Les déménageurs', 'SPORTIF', NULL, 5, 12, 15, 8, 30, 'PARTOUT', true, ARRAY['SPORTIF', 'COOPERATION']::theme_fiche[], ARRAY['Se dépenser', 'Coopérer', 'Réagir vite']::text[], ARRAY['Balles en mousse', 'Plots', 'Chronomètre']::text[], 'PRÉPARATION
Sépare le terrain en deux. Répartis le même nombre de balles dans chaque camp.

DÉROULEMENT
1. Au signal, chaque équipe envoie dans le camp adverse toutes les balles qu’elle trouve chez elle.
2. On ne prend qu’une balle à la fois et on ne franchit pas la ligne.
3. Au bout d’une minute, on s’arrête net.
4. L’équipe qui a le moins de balles dans son camp gagne la manche.

VARIANTE
On fait rouler les balles au lieu de les lancer, ou on utilise des boules de papier.

SÉCURITÉ
Balles en mousse seulement, lancées vers le sol et jamais vers la tête.'),
  ('8bbb1a3c-25fc-5074-ad04-af60888c5619', 172, 'Traverser la rivière', 'JEU', NULL, 7, 17, 25, 6, 20, 'PARTOUT', false, ARRAY['COOPERATION', 'LOGIQUE']::theme_fiche[], ARRAY['Coopérer', 'Stratégie', 'S’entraider']::text[], ARRAY['Dalles de carton ou carrés de tissu', 'Plots']::text[], 'PRÉPARATION
Trace une rivière de 8 m. Donne au groupe une dalle de moins que le nombre de joueurs.

DÉROULEMENT
1. Tout le groupe doit traverser sans poser le pied dans l’eau.
2. Seules les dalles protègent. On peut les déplacer.
3. Une dalle que personne ne touche est emportée par le courant.
4. Un pied à l’eau renvoie tout le groupe, ou seulement ce joueur, au départ.

SÉCURITÉ
Sur sol lisse, utilise des dalles antidérapantes. Pas de saut d’une dalle à l’autre.'),
  ('8f187a34-11e9-5f2c-af82-90128363a12f', 173, 'Les contes emmêlés', 'VEILLEE', NULL, 6, 14, 35, 4, 25, 'PARTOUT', false, ARRAY['EXPRESSION']::theme_fiche[], ARRAY['Imagination', 'Raconter', 'Improviser']::text[], ARRAY['Cartes personnages', 'lieux et objets']::text[], 'PRÉPARATION
Écris ou dessine des cartes tirées de contes connus.

DÉROULEMENT
1. Un conteur tire un personnage, un lieu et un objet.
2. Il commence l’histoire avec « Il était une fois ».
3. Après une minute, il tend une carte à un autre, qui doit l’ajouter aussitôt.
4. Le dernier conteur trouve une fin en utilisant la première carte.
5. Le groupe donne un titre au conte.'),
  ('8f87e167-efdd-5943-ad9b-40d291421de4', 174, 'Qui suis-je ?', 'JEU', NULL, 7, 17, 20, 4, 24, 'PARTOUT', false, ARRAY['LOGIQUE', 'EXPRESSION']::theme_fiche[], ARRAY['Déduire', 'Poser des questions', 'Connaissances']::text[], ARRAY['Papiers adhésifs', 'Crayons']::text[], 'PRÉPARATION
Écris des personnages connus de tous. Colle un papier dans le dos ou sur le front de chacun, sans le lui montrer.

DÉROULEMENT
1. Les joueurs se promènent et se posent des questions.
2. On répond seulement par oui ou par non.
3. On change de partenaire après deux questions.
4. Celui qui trouve son personnage aide les autres.
5. Le jeu finit quand chacun connaît son identité.

SÉCURITÉ
Personnages imaginaires ou célèbres, jamais des personnes du groupe.'),
  ('901eedf8-f139-576f-a7eb-2b9578f38518', 175, 'Le tour du monde en 80 minutes', 'GRAND_JEU', NULL, 6, 13, 80, 12, 60, 'PARTOUT', true, ARRAY['DECOUVERTE', 'EXPRESSION', 'MUSIQUE']::theme_fiche[], ARRAY['Découvrir des cultures', 'Curiosité', 'Coopérer']::text[], ARRAY['Passeports en papier', 'Tampons', 'Matériel de jeu', 'Musique']::text[], 'PRÉPARATION
Chaque animateur prépare un pays avec un jeu, un mot et une musique qui en viennent vraiment.

DÉROULEMENT
1. Chaque équipe reçoit un passeport.
2. Elle a 10 minutes par pays : dire bonjour dans la langue, apprendre un pas de danse, jouer à un jeu traditionnel.
3. Un tampon valide l’étape.
4. À la fin, chaque équipe choisit une découverte et la montre aux autres.

SÉCURITÉ
Évite les déguisements et les accents qui se moquent : renseigne-toi sur le pays, ou demande à une famille qui en vient.'),
  ('91152a35-c933-51c0-a7b0-f5aba5274720', 176, 'La ruée vers l’or', 'GRAND_JEU', NULL, 6, 13, 75, 12, 60, 'EXTERIEUR', true, ARRAY['SPORTIF', 'LOGIQUE', 'COOPERATION']::theme_fiche[], ARRAY['Stratégie', 'Se dépenser', 'Esprit d’équipe']::text[], ARRAY['Cailloux peints en doré', 'Foulards', 'Une banque', 'Plots']::text[], 'PRÉPARATION
Répartis des pépites dans une zone mine. Chaque équipe a une cabane. La banque est au milieu.

DÉROULEMENT
1. Les chercheurs prennent une pépite à la fois.
2. Ils la portent à la banque, qui remet un reçu.
3. Des bandits peuvent toucher un chercheur en chemin : il lui donne sa pépite.
4. Chaque équipe peut payer cinq pépites pour embaucher un shérif, qui protège un coéquipier.
5. L’équipe la plus riche en reçus gagne.

VARIANTE
Le cours de l’or change toutes les 10 minutes.

SÉCURITÉ
Pépites assez grosses pour ne pas être avalées et jamais lancées.'),
  ('9162232a-b1b8-5bfd-ac4e-f9985dea0fce', 177, 'La machine humaine', 'AUTRE', 'Expression', 5, 15, 15, 6, 30, 'PARTOUT', false, ARRAY['EXPRESSION', 'COOPERATION']::theme_fiche[], ARRAY['Imagination', 'Coopérer', 'Rythme']::text[], ARRAY[]::text[], 'PRÉPARATION
Dégage l’espace.

DÉROULEMENT
1. Un joueur se place au centre avec un geste et un bruit qui se répètent.
2. Un deuxième s’ajoute avec un geste qui complète le premier.
3. Tout le groupe finit par former une machine.
4. L’animateur la fait ralentir, accélérer, tomber en panne.
5. Le public devine ce que fabrique la machine.'),
  ('91639b20-0d1e-53d3-a2ef-eafec166db07', 178, 'Le mobile de la forêt', 'MANUEL', NULL, 5, 13, 45, 2, 16, 'PARTOUT', false, ARRAY['NATURE', 'CREATIF']::theme_fiche[], ARRAY['Équilibre', 'Observation', 'Découvrir la nature']::text[], ARRAY['Bâtons', 'Ficelle', 'Pommes de pin', 'Feuilles sèches', 'Perles']::text[], 'PRÉPARATION
Ramassez au sol des éléments secs pendant une promenade.

DÉROULEMENT
1. Choisis un bâton solide pour le haut.
2. Attache des fils de longueurs différentes.
3. Accroche un élément à chaque fil.
4. Suspends le mobile et regarde de quel côté il penche.
5. Déplace les fils jusqu’à l’équilibre.
6. Accrochez les mobiles dehors et écoutez-les.

SÉCURITÉ
On ne ramasse ni champignons ni baies.'),
  ('918c0ae0-bc5e-5e1f-ae15-2459732a5dbe', 179, 'Le photophore en bocal', 'MANUEL', NULL, 5, 14, 45, 2, 16, 'INTERIEUR', false, ARRAY['CREATIF', 'CALME']::theme_fiche[], ARRAY['Créativité', 'Motricité fine', 'Décorer']::text[], ARRAY['Bocaux en verre', 'Papier de soie', 'Colle vinylique', 'Pinceaux', 'Bougies LED']::text[], 'PRÉPARATION
Lave les bocaux et enlève les étiquettes. Dilue la colle avec un peu d’eau.

DÉROULEMENT
1. Déchire le papier de soie en petits morceaux.
2. Encolle une partie du bocal et pose les papiers en les faisant se chevaucher.
3. Recouvre d’une fine couche de colle.
4. Laisse sécher une heure.
5. Ajoute une bougie LED et éteins la lumière pour regarder les couleurs.

SÉCURITÉ
Bougie LED obligatoire : le papier peut prendre feu avec une vraie flamme.'),
  ('91d63040-a45d-5749-a5e7-20df60458f03', 180, 'La ligne du silence', 'JEU', NULL, 7, 17, 15, 8, 30, 'PARTOUT', false, ARRAY['COOPERATION', 'LOGIQUE']::theme_fiche[], ARRAY['Communiquer sans parler', 'Coopérer']::text[], ARRAY[]::text[], 'PRÉPARATION
Trace une ligne au sol.

DÉROULEMENT
1. Sans parler, le groupe se range par ordre de taille.
2. On recommence par date d’anniversaire, puis par ordre alphabétique des prénoms.
3. Les gestes sont permis, les mots écrits et les lèvres articulées ne le sont pas.
4. À chaque fois, on vérifie à voix haute.

VARIANTE
Sur un banc bas, sans mettre le pied par terre : il faut se croiser en s’aidant.'),
  ('9521c73d-33d3-54c3-a99f-99c5189f77f6', 181, 'Le ballon de baudruche infernal', 'JEU', NULL, 4, 12, 10, 5, 30, 'INTERIEUR', false, ARRAY['SPORTIF', 'COOPERATION']::theme_fiche[], ARRAY['Coordination', 'Coopérer', 'Réagir vite']::text[], ARRAY['Ballons de baudruche']::text[], 'PRÉPARATION
Dégage l’espace. Un ballon pour trois enfants.

DÉROULEMENT
1. Le groupe garde un ballon en l’air sans l’attraper.
2. Toutes les 30 secondes, on en ajoute un autre.
3. Quand un ballon touche le sol, on compte le temps tenu.
4. On recommence pour battre le record.

VARIANTE
Interdis les mains, puis autorise seulement la tête et les coudes.

SÉCURITÉ
Demande d’abord si quelqu’un est allergique au latex. Les ballons dégonflés et les morceaux éclatés restent hors de portée des moins de 8 ans : risque d’étouffement.'),
  ('9703b244-0cb0-5269-a507-d6f4192d2700', 182, 'Les graines voyageuses', 'AUTRE', 'Découverte', 6, 13, 45, 2, 24, 'PARTOUT', false, ARRAY['NATURE', 'DECOUVERTE', 'CREATIF']::theme_fiche[], ARRAY['Comprendre la nature', 'Expérimenter', 'Observation']::text[], ARRAY['Graines ramassées', 'Papier', 'Trombones', 'Ficelle', 'Chronomètre']::text[], 'PRÉPARATION
Réunis des graines qui voyagent de façons différentes : érable, pissenlit, bardane, gland.

DÉROULEMENT
1. Lâchez chaque graine de la même hauteur et chronométrez.
2. Classez-les : par le vent, par les animaux, en roulant.
3. Fabriquez une graine en papier lestée d’un trombone.
4. Qui reste le plus longtemps en l’air ? Qui va le plus loin ?
5. Modifiez une aile et testez de nouveau.'),
  ('97214a79-8591-5c95-a4a4-3363daad144a', 183, 'L’énigme de la traversée', 'AUTRE', 'Énigmes', 7, 15, 25, 3, 24, 'PARTOUT', true, ARRAY['LOGIQUE', 'COOPERATION']::theme_fiche[], ARRAY['Logique', 'Coopérer', 'Persévérer']::text[], ARRAY['Pancartes', 'Craies']::text[], 'PRÉPARATION
Trace une rivière. Distribue les rôles : fermier, loup, chèvre, chou.

DÉROULEMENT
1. Le fermier doit tout faire passer sur l’autre rive, avec une seule place dans sa barque en plus de la sienne.
2. Sans lui, le loup mange la chèvre et la chèvre mange le chou.
3. Le groupe teste en jouant la scène.
4. Il note le nombre de trajets.
5. Indice : on peut ramener quelqu’un en arrière.
6. La solution se fait en sept traversées.'),
  ('995f1b4e-65e4-5b53-a933-ba010bc85442', 184, 'L’ultimate', 'SPORTIF', NULL, 9, 17, 35, 8, 14, 'EXTERIEUR', true, ARRAY['SPORTIF', 'COOPERATION']::theme_fiche[], ARRAY['Fair-play', 'Se démarquer', 'Coopérer']::text[], ARRAY['Un frisbee', 'Plots', 'Chasubles']::text[], 'PRÉPARATION
Trace un terrain avec une zone d’en-but de 5 m à chaque extrémité. Fais d’abord 10 minutes de passes par deux.

DÉROULEMENT
1. Les équipes font avancer le disque par passes.
2. Le porteur du disque ne court pas : il pivote et a 10 secondes pour lancer.
3. Si le disque tombe, sort ou est intercepté, l’autre équipe attaque aussitôt.
4. Attraper le disque dans l’en-but adverse vaut un point.
5. Il n’y a pas d’arbitre : les joueurs se mettent d’accord entre eux.

SÉCURITÉ
C’est un sport sans contact. Utilise un disque souple avec les plus jeunes.'),
  ('99c1c99c-f18b-596e-acf7-a5b715ad258f', 185, 'Le memory fabriqué par le groupe', 'MANUEL', NULL, 4, 12, 60, 4, 24, 'INTERIEUR', false, ARRAY['CREATIF', 'LOGIQUE']::theme_fiche[], ARRAY['Mémoriser', 'Créativité', 'Partager son travail']::text[], ARRAY['Carton', 'Feutres', 'Ciseaux', 'Images']::text[], 'PRÉPARATION
Coupe des cartes toutes identiques. Deux cartes par enfant.

DÉROULEMENT
1. Chacun dessine deux fois la même image.
2. On vérifie que l’on ne voit pas le dessin au dos.
3. On mélange toutes les cartes et on les retourne.
4. À son tour, on retourne deux cartes : si elles sont pareilles, on les garde et on rejoue.
5. Le jeu rejoint l’étagère du centre avec le nom de ses auteurs.

VARIANTE
Une paire peut associer un animal et son petit, ou un mot et son image.'),
  ('9a314da1-4b58-5570-a6ec-c6fa341dcfaa', 186, 'La course des gouttes', 'JEU', NULL, 4, 12, 20, 4, 24, 'EXTERIEUR', true, ARRAY['DECOUVERTE', 'COOPERATION']::theme_fiche[], ARRAY['Précision', 'Coopérer', 'Se rafraîchir']::text[], ARRAY['Pipettes ou éponges', 'Gobelets', 'Bacs d’eau', 'Plateaux']::text[], 'PRÉPARATION
Remplis un bac par équipe avec un fond d’eau et pose un gobelet vide à 5 m.

DÉROULEMENT
1. Chaque joueur prend de l’eau avec une pipette ou une petite éponge.
2. Il marche jusqu’au gobelet et la verse.
3. Tout le monde peut avancer en même temps.
4. Quand une balle placée dans le gobelet atteint le bord, l’équipe a gagné.
5. On rejoue avec une cuillère trouée.

SÉCURITÉ
Un fond d’eau suffit. Un adulte reste près des bacs, qui sont vidés à la fin.'),
  ('9a44a967-f7eb-5bd8-a065-05874679171b', 187, 'Le marchand de sable a disparu', 'GRAND_JEU', NULL, 4, 7, 45, 8, 30, 'PARTOUT', false, ARRAY['DECOUVERTE', 'EXPRESSION']::theme_fiche[], ARRAY['Imagination', 'Écoute', 'Coopérer']::text[], ARRAY['Un costume', 'Petits sacs', 'Indices en images']::text[], 'PRÉPARATION
Un animateur est déguisé en étoile. Cache cinq sacs de sable doré dans la salle ou le jardin.

DÉROULEMENT
1. L’étoile raconte que plus personne ne dort depuis que le marchand a perdu son sable.
2. Les enfants suivent des images pour trouver chaque sac.
3. Devant chaque sac, une petite mission : marcher comme un chat, chuchoter un secret, souffler une plume.
4. Avec les cinq sacs, le marchand revient.
5. Il remercie les enfants et installe un temps calme.

SÉCURITÉ
Sacs bien fermés. Le personnage reste doux et montre son visage.'),
  ('9ac4f053-bf10-5b57-a36e-28838a1fabb3', 188, 'Le relais des serveurs', 'SPORTIF', NULL, 5, 13, 15, 8, 24, 'PARTOUT', true, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Équilibre', 'Coordination', 'Esprit d’équipe']::text[], ARRAY['Plateaux ou assiettes en carton', 'Gobelets en plastique', 'Plots']::text[], 'PRÉPARATION
Chaque équipe est en file derrière une ligne, avec un plateau et trois gobelets remplis d’eau au tiers.

DÉROULEMENT
1. Le premier porte le plateau jusqu’au plot, en fait le tour et revient.
2. Il passe le plateau au suivant sans poser les gobelets.
3. À la fin, on verse l’eau restante dans un verre.
4. L’équipe qui a le plus d’eau marque deux points, la plus rapide en marque un.

VARIANTE
À l’intérieur, remplace l’eau par des balles légères.

SÉCURITÉ
Sèche le sol s’il devient glissant.'),
  ('9b85be8f-fc30-5180-a25b-14e37d4266d6', 189, 'Les bouchons à trier', 'AUTRE', 'Éveil', 3, 6, 20, 1, 10, 'INTERIEUR', false, ARRAY['LOGIQUE', 'CALME']::theme_fiche[], ARRAY['Trier', 'Compter', 'Motricité fine']::text[], ARRAY['Gros bouchons de couleur', 'Boîtes à œufs', 'Pinces larges']::text[], 'PRÉPARATION
Lave de gros bouchons de lait ou de bocal. Prépare une boîte par enfant.

DÉROULEMENT
1. L’enfant range d’abord les bouchons par couleur.
2. Il en pose un par case.
3. Il suit ensuite un modèle : rouge, bleu, rouge, bleu.
4. Il invente un modèle pour son voisin.
5. Avec les plus grands, écris un nombre à remplir dans chaque case.

SÉCURITÉ
Seulement des bouchons trop gros pour être avalés, sous la surveillance d’un adulte.'),
  ('9b9d0ec2-54f0-5278-ae27-2dca3852379c', 190, 'Le blind test par équipes', 'VEILLEE', NULL, 8, 17, 45, 8, 50, 'PARTOUT', true, ARRAY['MUSIQUE', 'DECOUVERTE']::theme_fiche[], ARRAY['Culture musicale', 'Vitesse', 'Esprit d’équipe']::text[], ARRAY['Enceinte', 'Une liste de 30 extraits', 'Buzzers ou foulards']::text[], 'PRÉPARATION
Prépare trente extraits de 20 secondes, de styles et d’époques variés.

DÉROULEMENT
1. Première manche : retrouver le titre ou l’artiste.
2. Deuxième manche : continuer les paroles quand la musique s’arrête.
3. Troisième manche : deviner l’air fredonné par un coéquipier.
4. Une bonne réponse vaut un point, deux si l’équipe chante le refrain.
5. Une réponse criée hors de son tour ne compte pas.

SÉCURITÉ
Écoute les paroles en entier avant de choisir les chansons.'),
  ('9e056dfb-a099-5a2d-a743-3440f2529272', 191, 'La pétanque', 'SPORTIF', NULL, 6, 17, 40, 2, 6, 'EXTERIEUR', true, ARRAY['SPORTIF', 'CALME']::theme_fiche[], ARRAY['Précision', 'Fair-play', 'Stratégie']::text[], ARRAY['Boules en métal ou en plastique', 'Un cochonnet', 'Un mètre']::text[], 'PRÉPARATION
Trois joueurs au plus par équipe. Trace un cercle de lancer sur un sol dégagé.

DÉROULEMENT
1. Un joueur lance le cochonnet entre 6 et 10 m, moins loin avec les petits.
2. Son équipe joue la première boule. L’autre équipe joue jusqu’à placer une boule plus près.
3. L’équipe qui n’a pas le point rejoue, jusqu’à épuisement des boules.
4. L’équipe la plus proche marque un point par boule mieux placée que la meilleure boule adverse.
5. La partie se joue en 13 points.

SÉCURITÉ
Personne devant le cercle pendant un lancer. Boules en plastique pour les moins de 8 ans.'),
  ('9edbf7ab-a180-52d2-a28b-1fad9fc4cf47', 192, 'L’enquête sur l’arbre', 'AUTRE', 'Découverte', 7, 14, 45, 3, 24, 'EXTERIEUR', true, ARRAY['NATURE', 'DECOUVERTE', 'LOGIQUE']::theme_fiche[], ARRAY['Mesurer', 'Observation', 'Classer']::text[], ARRAY['Mètre ruban', 'Papier', 'Crayons gras', 'Guide des arbres']::text[], 'PRÉPARATION
Choisis trois arbres faciles à reconnaître.

DÉROULEMENT
1. Mesurez le tour du tronc à 1,30 m du sol.
2. Frottez un crayon sur une feuille posée contre l’écorce.
3. Regardez la feuille : bord lisse, denté ou découpé ?
4. Estimez la hauteur en comparant l’ombre de l’arbre avec celle d’un bâton d’un mètre.
5. Trouvez son nom avec le guide.
6. Rédigez sa carte d’identité.'),
  ('9ef63e41-23b2-5446-afae-70631a591866', 193, 'La queue du renard', 'SPORTIF', NULL, 4, 12, 15, 8, 30, 'PARTOUT', false, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Esquiver', 'Regarder autour de soi', 'Motricité']::text[], ARRAY['Foulards']::text[], 'PRÉPARATION
Chaque joueur coince un foulard à l’arrière de sa ceinture, en laissant dépasser au moins 20 cm.

DÉROULEMENT
1. Au signal, chacun essaie d’attraper les foulards des autres en protégeant le sien.
2. On n’a pas le droit de tenir son foulard ni de se coller contre un mur.
3. Un joueur qui perd sa queue continue à attraper celles des autres.
4. Au bout de 2 minutes, on compte les foulards de chacun.

VARIANTE
En équipes de couleur : on additionne les foulards pris à l’équipe adverse.

SÉCURITÉ
Le foulard est coincé, jamais noué.'),
  ('9f271011-a0e3-5b35-ad9f-ca25ae86f109', 194, 'Le doublage de film', 'AUTRE', 'Improvisation', 9, 17, 30, 4, 24, 'INTERIEUR', false, ARRAY['EXPRESSION', 'COOPERATION']::theme_fiche[], ARRAY['Se synchroniser', 'Improviser', 'Coopérer']::text[], ARRAY['Un écran', 'Extraits vidéo sans son']::text[], 'PRÉPARATION
Choisis des extraits d’une minute adaptés à l’âge, avec des personnages qui parlent.

DÉROULEMENT
1. Regardez l’extrait une fois sans le son.
2. Chaque groupe choisit ses voix et prépare un dialogue pendant 10 minutes.
3. Il double la scène en direct.
4. Le public compare deux versions du même extrait.
5. Ajoutez des bruitages avec des objets.

SÉCURITÉ
Diffuse des extraits dont tu as les droits, ou tourne une petite scène avec le groupe.'),
  ('9f39f9ab-51e3-50f6-acc4-66da5c77bc6f', 195, 'Les villages médiévaux', 'GRAND_JEU', NULL, 7, 14, 120, 20, 80, 'EXTERIEUR', true, ARRAY['DECOUVERTE', 'CREATIF', 'COOPERATION']::theme_fiche[], ARRAY['Imagination', 'Coopérer', 'Découvrir une époque']::text[], ARRAY['Tissus', 'Cartons', 'Peinture', 'Balles en mousse', 'Plots']::text[], 'PRÉPARATION
Divise le groupe en villages. Chacun reçoit du tissu et du carton.

DÉROULEMENT
1. Pendant 30 minutes, chaque village fabrique son blason, sa bannière et choisit son métier.
2. Les villages passent ensuite le tournoi : tir à la catapulte en mousse, course de chevaliers, joute verbale, transport de l’eau.
3. Chaque épreuve rapporte des écus.
4. Les écus servent à construire une maquette de château.
5. Un banquet ou un goûter commun ferme la journée.

SÉCURITÉ
Épées et lances interdites. Les projectiles sont en mousse.'),
  ('9f84c629-9ba5-5035-acb6-92d2d0f231c6', 196, 'Le procès du grand méchant loup', 'GRAND_JEU', NULL, 8, 14, 75, 12, 35, 'INTERIEUR', true, ARRAY['EXPRESSION', 'LOGIQUE']::theme_fiche[], ARRAY['Argumenter', 'Écoute', 'Prendre la parole']::text[], ARRAY['Costumes', 'Feuilles', 'Crayons', 'Une cloche']::text[], 'PRÉPARATION
Relis un conte connu avec le groupe. Répartis les rôles : juge, jurés, avocats, témoins, accusé.

DÉROULEMENT
1. Chaque camp prépare ses arguments pendant 20 minutes.
2. Le juge ouvre la séance et donne la parole.
3. Les témoins sont interrogés par les deux camps.
4. Chaque avocat termine par une plaidoirie de 2 minutes.
5. Le jury se retire et explique sa décision.
6. Demande à la fin si quelqu’un a changé d’avis.'),
  ('9fe6f45c-b242-5af4-a4e5-ffb50925413d', 197, 'La veillée des petits talents', 'VEILLEE', NULL, 6, 17, 75, 10, 60, 'PARTOUT', false, ARRAY['EXPRESSION', 'MUSIQUE']::theme_fiche[], ARRAY['Prendre confiance en soi', 'S’exprimer', 'Applaudir les autres']::text[], ARRAY['Enceinte', 'Costumes', 'Une scène', 'Lampe']::text[], 'PRÉPARATION
Ouvre les inscriptions la veille. Chaque numéro dure 3 minutes au plus et se répète avec un animateur.

DÉROULEMENT
1. Un duo de présentateurs annonce les numéros.
2. Alterne les styles : chant, blague, danse, tour, sport.
3. Le public reçoit une mission entre les numéros, comme inventer un applaudissement.
4. Il n’y a ni note ni classement.
5. Tout le monde monte sur scène pour le final.

SÉCURITÉ
Vérifie chaque numéro avant le spectacle, pour que personne ne soit tourné en ridicule.'),
  ('a0992e39-02f9-5a6a-a83f-c08e1675e98d', 198, 'Le flag des foulards', 'SPORTIF', NULL, 9, 16, 35, 8, 14, 'EXTERIEUR', true, ARRAY['SPORTIF', 'LOGIQUE']::theme_fiche[], ARRAY['Stratégie', 'Esprit d’équipe', 'Esquiver']::text[], ARRAY['Un ballon ovale souple', 'Foulards', 'Plots', 'Chasubles']::text[], 'PRÉPARATION
Chaque joueur coince un foulard de chaque côté de sa ceinture. Trace une zone de but à chaque bout.

DÉROULEMENT
1. L’attaque a quatre essais pour amener le ballon dans la zone de but.
2. Chaque essai commence par une passe vers l’arrière, puis on court ou on passe.
3. L’action s’arrête quand un défenseur prend un foulard au porteur du ballon, ou quand le ballon tombe.
4. On repart de l’endroit de l’arrêt. Après quatre essais, le ballon change de camp.

SÉCURITÉ
Aucun contact : on prend le foulard, on ne retient pas le joueur.'),
  ('a112495a-bc6b-5456-aebd-f10d1f94bcc9', 199, 'Le loup-garou du village', 'VEILLEE', NULL, 9, 17, 45, 8, 20, 'PARTOUT', false, ARRAY['LOGIQUE', 'EXPRESSION']::theme_fiche[], ARRAY['Écoute', 'Argumenter', 'Bluff']::text[], ARRAY['Cartes de rôles']::text[], 'PRÉPARATION
Distribue une carte secrète à chacun : deux loups pour huit à onze joueurs, une voyante, un médecin, et des villageois.

DÉROULEMENT
1. La nuit, tout le monde ferme les yeux. Les loups se réveillent et désignent une victime en silence.
2. La voyante découvre l’identité d’un joueur. Le médecin protège quelqu’un.
3. Au matin, le meneur annonce ce qui s’est passé.
4. Le village discute et vote pour éliminer un suspect.
5. Les villageois gagnent quand il n’y a plus de loups, et les loups quand ils sont aussi nombreux que les autres.

VARIANTE
Les joueurs éliminés deviennent des fantômes qui aident le meneur.

SÉCURITÉ
Avec les plus jeunes, remplace la mort par un départ en voyage.'),
  ('a164fb17-5c7a-56e7-a8ff-e3d62da7b9a6', 200, 'Mission sur Mars', 'GRAND_JEU', NULL, 7, 13, 90, 10, 40, 'PARTOUT', true, ARRAY['DECOUVERTE', 'COOPERATION', 'CREATIF']::theme_fiche[], ARRAY['Coopérer', 'Imagination', 'Découvrir l’espace']::text[], ARRAY['Cartons', 'Aluminium', 'Bandeaux', 'Seaux', 'Énigmes']::text[], 'PRÉPARATION
Installe un centre d’entraînement avec quatre ateliers, puis un parcours qui représente Mars.

DÉROULEMENT
1. Les astronautes s’entraînent : équilibre, mémoire, réparation à deux mains, communication les yeux bandés.
2. Chaque équipe construit un module avec des cartons.
3. Sur Mars, elle collecte des roches de couleur sans poser le pied hors des dalles.
4. Une tempête oblige tout le monde à se réfugier au même endroit.
5. Pour redécoller, les équipes mettent leurs roches en commun et composent le code.

SÉCURITÉ
Pas de casque fermé autour de la tête.'),
  ('a23df810-9539-593b-aee4-f3001d4c0e2c', 201, 'Le labyrinthe des sens', 'GRAND_JEU', NULL, 5, 13, 60, 8, 30, 'PARTOUT', false, ARRAY['DECOUVERTE', 'CALME']::theme_fiche[], ARRAY['Découvrir ses sens', 'Confiance', 'Concentration']::text[], ARRAY['Bandeaux', 'Boîtes', 'Matières variées', 'Épices', 'Instruments']::text[], 'PRÉPARATION
Installe cinq salles ou coins, un par sens.

DÉROULEMENT
1. Au toucher : reconnaître des objets dans une boîte.
2. À l’odorat : retrouver deux par deux des flacons d’odeurs.
3. À l’ouïe : suivre un son les yeux fermés.
4. Au goût : deviner des aliments simples.
5. À la vue : trouver les différences entre deux tableaux d’objets.
6. Chaque équipe garde les traces de ses découvertes dans un carnet.

SÉCURITÉ
Vérifie les allergies et les régimes avant l’atelier du goût. Le bandeau n’est jamais obligatoire.'),
  ('a2c1a115-b265-5957-a3d7-a85cbb22c8c4', 202, 'Retrouve ton arbre', 'JEU', NULL, 6, 14, 25, 4, 24, 'EXTERIEUR', false, ARRAY['NATURE', 'CALME', 'COOPERATION']::theme_fiche[], ARRAY['Découvrir ses sens', 'Confiance', 'Découvrir la nature']::text[], ARRAY['Bandeaux']::text[], 'PRÉPARATION
Choisis un coin de bois dégagé, sans ronces ni trous.

DÉROULEMENT
1. Par deux, l’un ferme les yeux ou met un bandeau.
2. L’autre le conduit lentement jusqu’à un arbre.
3. Il touche l’écorce, les racines, mesure le tronc avec ses bras et le sent.
4. Son partenaire le ramène par un autre chemin.
5. Les yeux ouverts, il cherche son arbre.
6. On échange les rôles.

SÉCURITÉ
Vérifie qu’il n’y a pas de chenilles processionnaires ni de nid sur les arbres choisis.'),
  ('a31fec31-2ea4-576c-af76-087a4fce94e2', 203, 'Le portrait croisé', 'JEU', NULL, 7, 17, 30, 6, 24, 'INTERIEUR', false, ARRAY['EXPRESSION', 'CREATIF']::theme_fiche[], ARRAY['Écoute', 'Se présenter', 'Créer du lien']::text[], ARRAY['Feuilles', 'Crayons']::text[], 'PRÉPARATION
Forme des duos de personnes qui se connaissent peu.

DÉROULEMENT
1. Pendant 5 minutes, l’un pose des questions à l’autre et dessine son portrait.
2. On échange les rôles.
3. Chaque duo passe devant le groupe : chacun présente son partenaire en montrant le portrait.
4. Affiche tous les portraits dans la salle.

VARIANTE
Dessine sans regarder sa feuille : les portraits sont drôles et personne n’a peur de mal dessiner.'),
  ('a38ce624-74d5-5eb2-a82a-8d26564c200e', 204, 'Les bâtonnets de Nim', 'JEU', NULL, 7, 15, 15, 2, 24, 'PARTOUT', false, ARRAY['LOGIQUE', 'CALME']::theme_fiche[], ARRAY['Logique', 'Anticiper', 'Tester des idées']::text[], ARRAY['16 bâtonnets par duo']::text[], 'PRÉPARATION
Dispose les bâtonnets en quatre rangées de 1, 3, 5 et 7.

DÉROULEMENT
1. À son tour, on enlève autant de bâtonnets que l’on veut, mais dans une seule rangée.
2. Celui qui prend le dernier bâtonnet perd.
3. Faites cinq parties en changeant de premier joueur.
4. Cherchez des situations où l’on est sûr de gagner.
5. Testez votre idée contre un autre duo.'),
  ('a762825c-9467-553b-a920-4ba4c9eea5d5', 205, 'Le chat glacé', 'JEU', NULL, 4, 10, 15, 8, 30, 'PARTOUT', false, ARRAY['SPORTIF', 'COOPERATION']::theme_fiche[], ARRAY['Se dépenser', 'S’entraider']::text[], ARRAY['Chasubles']::text[], 'PRÉPARATION
Délimite le terrain et choisis un chat pour dix joueurs environ. Donne-lui une chasuble.

DÉROULEMENT
1. Un joueur touché se fige, jambes écartées et bras levés.
2. Un joueur libre peut le délivrer en lui touchant les deux mains.
3. Le chat gagne si tout le monde est figé avant la fin du temps.
4. On change de chat toutes les 2 ou 3 minutes.

VARIANTE
Pour délivrer un joueur, il faut faire avec lui trois sauts sur place.

SÉCURITÉ
Évite la variante où l’on passe entre les jambes sur un sol dur.'),
  ('a8ffbc9f-e1b7-5c5c-a798-9df67a411d18', 206, 'Le tennis ballon', 'SPORTIF', NULL, 8, 16, 25, 4, 12, 'EXTERIEUR', true, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Contrôler le ballon', 'Coopérer']::text[], ARRAY['Un ballon léger', 'Un banc ou une corde', 'Plots']::text[], 'PRÉPARATION
Partage un petit terrain en deux avec un banc ou une corde à 1 m de haut.

DÉROULEMENT
1. On renvoie le ballon dans le camp d’en face avec le pied, la cuisse ou la tête.
2. Chaque équipe a trois touches au plus, et un seul rebond est permis entre deux touches.
3. Une équipe marque si l’autre ne parvient pas à renvoyer.
4. On joue en 11 points et on tourne de poste à chaque service.'),
  ('a92900b7-f87a-5426-a403-fcc2cdc57fe7', 207, 'Les douaniers et les contrebandiers', 'SPORTIF', NULL, 8, 15, 30, 12, 40, 'EXTERIEUR', true, ARRAY['SPORTIF', 'LOGIQUE']::theme_fiche[], ARRAY['Stratégie', 'Bluff', 'Esprit d’équipe']::text[], ARRAY['Petits papiers', 'Plots', 'Un seau']::text[], 'PRÉPARATION
Deux équipes. Les contrebandiers reçoivent chacun un papier plié : quelques-uns portent une croix, la marchandise. Trace une zone de douane large de 15 m, avec le seau derrière.

DÉROULEMENT
1. Les contrebandiers traversent la zone pour déposer leur papier dans le seau.
2. Un joueur touché montre son papier. S’il est vide, il repart avec un nouveau. S’il porte une croix, le douanier le garde.
3. Au bout de 10 minutes, on compte les marchandises passées.
4. On échange les rôles et on compare.

VARIANTE
Attribue des valeurs différentes aux marchandises.

SÉCURITÉ
On touche, on n’agrippe pas et on ne fouille pas.'),
  ('a929bbd9-4c89-5a8f-acc9-178c97f0ad86', 208, 'La grande évasion', 'GRAND_JEU', NULL, 9, 16, 60, 15, 50, 'EXTERIEUR', true, ARRAY['SPORTIF', 'LOGIQUE', 'COOPERATION']::theme_fiche[], ARRAY['Discrétion', 'Stratégie', 'S’entraider']::text[], ARRAY['Plots', 'Foulards', 'Cartes de matériel']::text[], 'PRÉPARATION
Trace une prison au centre, des caches autour avec des cartes (corde, clé, plan, déguisement) et une ligne de liberté au loin.

DÉROULEMENT
1. Les gardiens patrouillent hors de la prison.
2. Les prisonniers sortent un par un pour trouver les quatre cartes.
3. Un joueur touché rend sa carte et revient dans la prison.
4. Quand le groupe a les quatre cartes, il peut tenter l’évasion tous ensemble.
5. On compte les joueurs qui passent la ligne, puis on inverse les rôles.

SÉCURITÉ
Les gardiens touchent, ils ne retiennent pas. Surveille les zones cachées.'),
  ('abb08eca-17d4-580e-af95-68c0f60b8549', 209, 'Le basket en étoile', 'SPORTIF', NULL, 7, 15, 15, 6, 20, 'PARTOUT', false, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Adresse', 'Persévérer']::text[], ARRAY['Un panier', '2 ballons', 'Craies']::text[], 'PRÉPARATION
Trace six points de tir numérotés autour du panier, du plus facile au plus difficile.

DÉROULEMENT
1. Chaque joueur commence au point 1.
2. S’il marque, il passe au point suivant et rejoue. S’il manque, il attend son tour.
3. Il peut tenter un deuxième essai : s’il réussit, il avance, s’il rate, il revient au point 1.
4. Le premier qui réussit le point 6 gagne.'),
  ('abea867f-82a5-5d77-a460-00e38bb198c1', 210, 'Le téléphone dessiné', 'JEU', NULL, 8, 17, 25, 5, 12, 'INTERIEUR', false, ARRAY['EXPRESSION', 'CREATIF']::theme_fiche[], ARRAY['Imagination', 'Observation', 'Rire ensemble']::text[], ARRAY['Feuilles', 'Crayons']::text[], 'PRÉPARATION
Chaque joueur prépare autant de petites feuilles qu’il y a de joueurs.

DÉROULEMENT
1. Chacun écrit une phrase et passe son paquet à gauche.
2. Le voisin lit, met la phrase dessous et la dessine.
3. Le suivant regarde seulement le dessin et écrit une phrase.
4. On alterne jusqu’au retour du paquet à son propriétaire.
5. Chacun montre sa série depuis le début.'),
  ('ad79470d-9eb8-5443-a9a3-85547fdff017', 211, 'La course à trois pieds', 'SPORTIF', NULL, 6, 14, 15, 8, 30, 'EXTERIEUR', true, ARRAY['SPORTIF', 'COOPERATION']::theme_fiche[], ARRAY['Se synchroniser', 'Communiquer', 'Coopérer']::text[], ARRAY['Foulards larges', 'Plots']::text[], 'PRÉPARATION
Les joueurs se mettent par deux, de taille proche. Relie leurs chevilles voisines avec un foulard large, sans serrer.

DÉROULEMENT
1. Laisse 3 minutes pour s’entraîner à marcher ensemble.
2. Chaque duo fait l’aller-retour autour du plot.
3. Le duo suivant part quand le précédent franchit la ligne.
4. On discute de ce qui aide : compter, se tenir par l’épaule.

SÉCURITÉ
Sur l’herbe, en marchant vite plutôt qu’en courant. Le foulard doit pouvoir glisser.'),
  ('ade3ded7-0154-5916-ae1b-e6fa0b0e9757', 212, 'Le passeport du groupe', 'MANUEL', NULL, 6, 13, 45, 5, 25, 'INTERIEUR', false, ARRAY['CREATIF', 'DECOUVERTE']::theme_fiche[], ARRAY['Se présenter', 'Créativité', 'Créer du lien']::text[], ARRAY['Papier épais', 'Feutres', 'Ciseaux', 'Colle', 'Tampons']::text[], 'PRÉPARATION
Plie des feuilles en deux pour faire des petits carnets.

DÉROULEMENT
1. Chacun décore sa couverture et remplit sa page d’identité : prénom, dessin, trois choses aimées, un talent.
2. Les autres pages servent aux visas.
3. Pour obtenir un visa, il faut apprendre une chose nouvelle sur quelqu’un, qui dessine alors son tampon.
4. Le carnet se complète pendant tout le séjour.'),
  ('ae5d2db3-b5b7-5f9b-a0fa-cc672159b070', 213, 'La thèque', 'SPORTIF', NULL, 8, 15, 40, 12, 26, 'EXTERIEUR', true, ARRAY['SPORTIF', 'LOGIQUE']::theme_fiche[], ARRAY['Viser', 'Courir', 'Stratégie']::text[], ARRAY['Une balle de tennis', 'Une raquette ou une batte en mousse', '5 bases', 'Plots']::text[], 'PRÉPARATION
Place cinq bases en pentagone. Une équipe frappe, l’autre est répartie dans le champ.

DÉROULEMENT
1. Un joueur de l’équipe qui frappe envoie la balle dans le terrain et court vers la première base.
2. La défense récupère la balle et la renvoie au lanceur, placé dans son cerceau.
3. Dès que le lanceur a la balle, tout coureur entre deux bases est éliminé.
4. Un tour complet rapporte un point, et cinq s’il est fait sur sa propre frappe.
5. On change quand tout le monde a frappé.

SÉCURITÉ
Une zone de 5 m reste vide autour du frappeur, qui pose sa batte avant de courir.'),
  ('b001110d-7137-56f7-a5e6-add41d55adf8', 214, 'Un, deux, trois, soleil', 'JEU', NULL, 4, 10, 10, 5, 25, 'PARTOUT', false, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Équilibre', 'Concentration', 'Maîtriser ses gestes']::text[], ARRAY['Un mur ou un arbre']::text[], 'PRÉPARATION
Trace une ligne de départ à une quinzaine de mètres du mur.

DÉROULEMENT
1. Le meneur se tourne vers le mur et dit « un, deux, trois, soleil ! ».
2. Pendant ce temps, les autres avancent.
3. Au mot « soleil », il se retourne : tout le monde doit être immobile.
4. Un joueur vu en train de bouger repart de la ligne.
5. Le premier qui touche le mur devient meneur.

VARIANTE
Après « soleil », le meneur ajoute une pose à prendre : flamant rose, statue, robot.'),
  ('b020fe42-009a-5850-ad59-b35e634bc729', 215, 'Le petit géographe des nuages', 'AUTRE', 'Temps calme', 4, 14, 25, 1, 30, 'EXTERIEUR', false, ARRAY['NATURE', 'CALME', 'EXPRESSION']::theme_fiche[], ARRAY['Imagination', 'Observation', 'S’apaiser']::text[], ARRAY['Couvertures', 'Feuilles', 'Crayons']::text[], 'PRÉPARATION
Choisis un jour avec des nuages blancs qui avancent.

DÉROULEMENT
1. Allongez-vous et regardez le ciel en silence pendant 2 minutes.
2. Chacun montre une forme qu’il voit.
3. Un enfant commence une histoire avec un nuage, le suivant continue avec un autre.
4. Dessinez trois nuages et donnez-leur un nom.
5. Cherchez ensuite leur vrai nom : cumulus, cirrus ou stratus.

SÉCURITÉ
On ne regarde jamais le soleil, même avec des lunettes de soleil.'),
  ('b090195a-2c01-599a-a48b-3a07406498f8', 216, 'La chanson du séjour', 'AUTRE', 'Musique', 8, 17, 75, 4, 30, 'PARTOUT', false, ARRAY['MUSIQUE', 'EXPRESSION', 'COOPERATION']::theme_fiche[], ARRAY['Écrire à plusieurs', 'Coopérer', 'Garder un souvenir']::text[], ARRAY['Feuilles', 'Crayons', 'Une musique connue']::text[], 'PRÉPARATION
Choisissez un air simple que tout le monde connaît.

DÉROULEMENT
1. Listez les meilleurs moments, les blagues et les mots du groupe.
2. Comptez les syllabes de l’air d’origine.
3. Chaque équipe écrit un couplet, et tout le monde écrit le refrain.
4. Assemblez et chantez en vérifiant que cela tombe juste.
5. Ajoutez des gestes et chantez-la à la dernière veillée.

SÉCURITÉ
Relis les couplets : personne ne doit y être moqué.'),
  ('b13f2bea-fdc3-5329-ae1e-f5632f2267fd', 217, 'Le parcours pieds nus', 'AUTRE', 'Découverte', 3, 12, 40, 4, 20, 'EXTERIEUR', false, ARRAY['NATURE', 'DECOUVERTE', 'CALME']::theme_fiche[], ARRAY['Découvrir ses sens', 'Confiance', 'Observation']::text[], ARRAY['Bacs', 'Mousse', 'Sable', 'Écorces', 'Galets', 'Eau', 'Serviettes']::text[], 'PRÉPARATION
Remplis chaque bac d’une matière différente et vérifie tout à la main.

DÉROULEMENT
1. Les enfants enlèvent chaussures et chaussettes.
2. Ils traversent les bacs lentement, d’abord les yeux ouverts.
3. À deux, on recommence les yeux fermés en donnant la main.
4. Chacun dit un mot pour décrire chaque matière.
5. On finit par un bac d’eau tiède et une serviette.

SÉCURITÉ
Aucun verre, épine ou objet pointu. Un pansement ou une plaie au pied : l’enfant participe avec les mains.'),
  ('b149e072-8466-5ced-ad9d-fa801b4e6463', 218, 'La corde aux objets', 'JEU', NULL, 8, 17, 30, 6, 16, 'PARTOUT', false, ARRAY['COOPERATION', 'LOGIQUE']::theme_fiche[], ARRAY['Résoudre un problème', 'Répartir les rôles', 'Communiquer']::text[], ARRAY['Ficelle', 'Un seau', 'Un gros élastique', 'Balles légères']::text[], 'PRÉPARATION
Trace un cercle de 3 m avec un seau de balles au centre et un seau vide à côté. Attache des ficelles à l’élastique.

DÉROULEMENT
1. Le groupe doit transférer les balles d’un seau à l’autre sans entrer dans le cercle.
2. Il ne peut utiliser que l’élastique et ses ficelles.
3. Laisse 3 minutes de réflexion avant le premier essai.
4. Après 15 minutes, donne un indice : l’élastique s’ouvre quand toutes les ficelles tirent.'),
  ('b2a4fe2f-bf2f-51a3-a26a-681340205197', 219, 'La fresque de mains', 'MANUEL', NULL, 3, 10, 45, 4, 30, 'PARTOUT', false, ARRAY['CREATIF', 'COOPERATION']::theme_fiche[], ARRAY['Créer ensemble', 'Découvrir les couleurs', 'Coopérer']::text[], ARRAY['Grand papier', 'Peinture lavable', 'Assiettes', 'Tabliers', 'Eau et savon']::text[], 'PRÉPARATION
Dessine au crayon un grand arbre sans feuilles. Prépare une couleur par assiette.

DÉROULEMENT
1. Chaque enfant pose sa main dans la peinture puis sur une branche.
2. Les mains deviennent des feuilles, des oiseaux ou des papillons avec quelques traits de feutre.
3. On écrit les prénoms à côté.
4. Le groupe choisit un titre.
5. On affiche la fresque pour les parents.

SÉCURITÉ
Peinture à l’eau, adaptée à la peau. Vérifie le sol, qui peut devenir glissant.'),
  ('b3484d70-7ad5-5535-a01d-5951dedab2d9', 220, 'Les brochettes de fruits arc-en-ciel', 'AUTRE', 'Cuisine', 4, 14, 40, 2, 20, 'PARTOUT', false, ARRAY['CREATIF', 'DECOUVERTE']::theme_fiche[], ARRAY['Découvrir des goûts', 'Motricité fine', 'Hygiène']::text[], ARRAY['Fruits de saison', 'Piques à bout rond', 'Planches', 'Couteaux adaptés', 'Saladiers']::text[], 'PRÉPARATION
Note les allergies. Fais laver les mains, puis les fruits.

DÉROULEMENT
1. Les enfants trient les fruits par couleur.
2. Ils les coupent avec un couteau adapté à leur âge.
3. Chacun compose une brochette dans l’ordre de l’arc-en-ciel.
4. On goûte un fruit inconnu et on le décrit.
5. On range et on lave le plan de travail ensemble.

SÉCURITÉ
Coupe les grains de raisin en quatre dans la longueur pour les moins de 6 ans. Aucun pique pointu.'),
  ('b4ab9255-5765-5b55-ab77-1546655c2343', 221, 'Le béret', 'SPORTIF', NULL, 6, 14, 20, 10, 30, 'PARTOUT', true, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Réagir vite', 'Écoute', 'Esprit d’équipe']::text[], ARRAY['Un foulard']::text[], 'PRÉPARATION
Place deux équipes face à face, à 15 m environ. Donne un numéro à chaque joueur : les mêmes numéros dans les deux équipes. Pose le foulard au milieu.

DÉROULEMENT
1. L’animateur appelle un numéro.
2. Les deux joueurs concernés courent vers le foulard.
3. Celui qui le rapporte dans son camp sans être touché marque un point.
4. S’il est touché par l’adversaire alors qu’il tient le foulard, le point va à l’autre équipe.

VARIANTE
Appelle plusieurs numéros, ou une petite opération dont le résultat donne le numéro.

SÉCURITÉ
Un seul foulard au milieu : on ne plonge pas et on ne se penche pas tête en avant.'),
  ('b6765d66-d6c8-5e8c-a780-ecf2ebf72752', 222, 'Le trésor de poche', 'JEU', NULL, 6, 15, 25, 5, 20, 'PARTOUT', false, ARRAY['EXPRESSION', 'CALME']::theme_fiche[], ARRAY['Se présenter', 'Écoute', 'Respecter les autres']::text[], ARRAY[]::text[], 'PRÉPARATION
Demande à chacun de choisir un objet qui compte pour lui, ou d’en ramasser un dehors.

DÉROULEMENT
1. En cercle, chacun montre son objet et explique son choix en une minute.
2. Les autres posent une question chacun leur tour.
3. Les objets sont posés au centre.
4. Pour finir, l’animateur montre un objet, et le groupe redit ce qu’il a retenu.

SÉCURITÉ
Personne n’est obligé de raconter. Les objets restent dans les mains de leur propriétaire ou au centre.'),
  ('b6f5f712-51bd-50a2-a89a-b917b470eec7', 223, 'Le relais de la cuillère', 'SPORTIF', NULL, 4, 11, 10, 6, 30, 'PARTOUT', true, ARRAY['SPORTIF', 'CALME']::theme_fiche[], ARRAY['Équilibre', 'Concentration', 'Patience']::text[], ARRAY['Cuillères', 'Balles de ping-pong', 'Plots']::text[], 'PRÉPARATION
Un aller-retour de 8 m pour chaque équipe.

DÉROULEMENT
1. Chaque joueur porte une balle dans une cuillère tenue d’une main, autour du plot.
2. Si la balle tombe, il s’arrête, la remet et repart.
3. Il transmet la cuillère au suivant.
4. On rejoue en tenant la cuillère de l’autre main.

VARIANTE
Ajoute des obstacles bas ou un petit slalom.

SÉCURITÉ
La cuillère se tient à la main, jamais dans la bouche pendant une course.'),
  ('b745c139-f49e-5d10-a8e0-244e7679f21a', 224, 'Le relais des tuyaux', 'JEU', NULL, 7, 17, 20, 6, 24, 'PARTOUT', true, ARRAY['COOPERATION']::theme_fiche[], ARRAY['Coopérer', 'Précision', 'Garder son calme']::text[], ARRAY['Demi-tuyaux ou carton plié en gouttière', 'Billes', 'Un seau']::text[], 'PRÉPARATION
Chaque joueur a une gouttière. Le seau d’arrivée est à 8 m.

DÉROULEMENT
1. La bille part de la première gouttière et roule de l’une à l’autre.
2. Quand la bille est passée, le joueur court se replacer au bout de la file.
3. Personne ne touche la bille avec la main.
4. Si elle tombe, l’équipe repart du début.
5. On compte les billes arrivées en 5 minutes.

SÉCURITÉ
Billes interdites avec les enfants qui portent encore des objets à la bouche.'),
  ('b7b52e52-c06c-50ae-ab06-024e7ea527b0', 225, 'Le hockey balai', 'SPORTIF', NULL, 8, 15, 25, 8, 12, 'PARTOUT', true, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Coordination', 'Esprit d’équipe', 'Maîtriser sa force']::text[], ARRAY['Crosses en plastique ou balais', 'Une balle en mousse', 'Plots', 'Chasubles']::text[], 'PRÉPARATION
Trace deux buts étroits. Quatre à cinq joueurs par équipe, les autres arbitrent ou tournent.

DÉROULEMENT
1. On fait avancer la balle avec la crosse, jamais avec le pied.
2. La crosse ne monte pas au-dessus du genou : sinon, la balle va à l’autre équipe.
3. Personne n’entre dans la zone devant le but.
4. On change les joueurs toutes les 3 minutes.

SÉCURITÉ
Balle en mousse, crosse à deux mains et basse. Un geste dangereux entraîne une minute de pause.'),
  ('b831ea17-eed4-5fb9-a9f3-6dfb7c517821', 226, 'Le plan secret du centre', 'AUTRE', 'Énigmes', 7, 13, 50, 4, 24, 'PARTOUT', true, ARRAY['LOGIQUE', 'DECOUVERTE', 'COOPERATION']::theme_fiche[], ARRAY['Se repérer dans l’espace', 'Observation', 'Coopérer']::text[], ARRAY['Feuilles', 'Règles', 'Crayons', 'Un petit objet']::text[], 'PRÉPARATION
Montre un plan simple avec sa légende.

DÉROULEMENT
1. Chaque équipe dessine le plan d’une salle ou de la cour vue de haut.
2. Elle ajoute une légende et une flèche vers le nord.
3. Elle cache un objet et le marque d’une croix.
4. Les équipes échangent leurs plans et cherchent l’objet.
5. Elles disent ce qui manquait au plan, et on l’améliore.'),
  ('b896785c-0066-5589-afb5-33005645bc71', 227, 'Le bingo des oiseaux', 'JEU', NULL, 6, 15, 45, 2, 20, 'EXTERIEUR', false, ARRAY['NATURE', 'CALME']::theme_fiche[], ARRAY['Observation', 'Patience', 'Écoute']::text[], ARRAY['Grilles d’oiseaux', 'Jumelles', 'Crayons']::text[], 'PRÉPARATION
Choisis neuf oiseaux communs chez toi : merle, mésange, pigeon, pie, moineau. Pars tôt le matin si possible.

DÉROULEMENT
1. Apprenez d’abord à reconnaître trois oiseaux et leur chant.
2. Installez-vous en silence pendant 10 minutes.
3. Cochez chaque oiseau vu ou entendu.
4. Changez d’endroit et recommencez.
5. Comparez : quel lieu accueille le plus d’espèces ?
6. Remerciez les oiseaux en laissant le lieu propre.

SÉCURITÉ
On ne s’approche pas des nids et on ne regarde pas le soleil avec les jumelles.'),
  ('b9438a48-051d-5d21-a85e-21d817d9564a', 228, 'Les boules d’énergie sans cuisson', 'AUTRE', 'Cuisine', 5, 15, 30, 3, 20, 'INTERIEUR', false, ARRAY['DECOUVERTE']::theme_fiche[], ARRAY['Mesurer', 'Suivre une recette', 'Hygiène']::text[], ARRAY['Flocons d’avoine', 'Dattes ou banane', 'Cacao', 'Noix de coco râpée', 'Saladier']::text[], 'PRÉPARATION
Vérifie les allergies avant l’achat. Pour vingt boules : 200 g de flocons, 200 g de dattes tendres, 2 cuillères de cacao, un peu d’eau.

DÉROULEMENT
1. Un adulte mixe les dattes avec trois cuillères d’eau.
2. Les enfants ajoutent les flocons et le cacao, puis mélangent à la main.
3. Ils roulent des boules de la taille d’une noix.
4. Ils les passent dans la noix de coco.
5. Au frais pendant 30 minutes.
6. On les mange le jour même.

SÉCURITÉ
Mains lavées avant et après. Le mixeur est utilisé par un adulte. Dattes dénoyautées et vérifiées.'),
  ('b9675d48-40b5-5c44-a389-a2be8028ae7f', 229, 'La boîte à toucher', 'AUTRE', 'Éveil des sens', 3, 8, 20, 2, 12, 'INTERIEUR', false, ARRAY['DECOUVERTE', 'CALME']::theme_fiche[], ARRAY['Découvrir ses sens', 'Enrichir son vocabulaire', 'Oser']::text[], ARRAY['Une boîte avec un trou', 'Objets de textures variées']::text[], 'PRÉPARATION
Prépare huit objets sans danger : éponge, pomme de pin, cuillère, laine, brosse douce.

DÉROULEMENT
1. Montre d’abord tous les objets et nommez-les.
2. Cache un objet dans la boîte.
3. Un enfant y met la main et décrit ce qu’il sent : doux, froid, rond.
4. Les autres devinent.
5. Il sort l’objet pour vérifier.
6. Avec les plus grands, on ne montre pas les objets avant.

SÉCURITÉ
Objets assez gros pour ne pas être avalés et sans pointe. Un enfant peut regarder s’il a peur.'),
  ('ba7a1449-c4bb-5710-a641-4c17295f1e5f', 230, 'La maison des insectes', 'MANUEL', NULL, 7, 14, 75, 3, 14, 'PARTOUT', false, ARRAY['NATURE', 'CREATIF', 'COOPERATION']::theme_fiche[], ARRAY['Découvrir la nature', 'Coopérer', 'Construire']::text[], ARRAY['Une caisse en bois', 'Tiges creuses', 'Pommes de pin', 'Briques creuses', 'Paille', 'Grillage']::text[], 'PRÉPARATION
Récupère une caisse solide avec un fond et cherche un endroit ensoleillé, à l’abri du vent.

DÉROULEMENT
1. Répartis les équipes : tiges de bambou, bois percé par un adulte, paille, pommes de pin.
2. Chaque équipe remplit une case bien serrée.
3. Un adulte fixe un grillage devant.
4. Installez l’hôtel au sud ou au sud-est, près de fleurs.
5. Préparez une feuille d’observation : qui est venu, et dans quelle case ?

SÉCURITÉ
Un adulte perce et cloue. On observe sans mettre les doigts dans les trous.'),
  ('bc2737d9-c32a-5ebd-a6d9-1d17bce4cd96', 231, 'Le volley au drap', 'SPORTIF', NULL, 7, 15, 20, 12, 24, 'PARTOUT', true, ARRAY['SPORTIF', 'COOPERATION']::theme_fiche[], ARRAY['Coopérer', 'Se synchroniser']::text[], ARRAY['2 draps', 'Un ballon léger', 'Une corde ou un filet']::text[], 'PRÉPARATION
Tends la corde à 1,80 m environ. Chaque équipe tient son drap par les bords.

DÉROULEMENT
1. Une équipe envoie le ballon par-dessus la corde en tendant son drap d’un coup.
2. L’autre équipe se déplace pour le recevoir dans son drap.
3. Si le ballon tombe dans son camp ou sort, l’adversaire marque un point.
4. On joue en 10 points.

VARIANTE
Par deux avec une serviette, sur un terrain plus petit.

SÉCURITÉ
Signale la corde avec des foulards pour qu’elle soit bien visible.'),
  ('bd06de54-b704-56a5-ae67-10448339a331', 232, 'Le jeu du plus petit nombre', 'JEU', NULL, 8, 17, 10, 5, 40, 'PARTOUT', false, ARRAY['LOGIQUE']::theme_fiche[], ARRAY['Stratégie', 'Deviner les autres', 'Accepter le hasard']::text[], ARRAY['Papiers', 'Crayons']::text[], 'PRÉPARATION
Donne un papier à chacun.

DÉROULEMENT
1. Chacun écrit en secret un nombre entier, à partir de 1.
2. On lit tous les papiers.
3. Le plus petit nombre écrit par une seule personne gagne.
4. On note le résultat et on rejoue cinq manches.
5. Parlez de vos stratégies : est-ce que choisir 1 est une bonne idée ?'),
  ('bd291c62-a48e-550f-abbc-137c61bf47ac', 233, 'Le grand ménage des couleurs', 'JEU', NULL, 3, 6, 15, 4, 16, 'PARTOUT', false, ARRAY['DECOUVERTE', 'SPORTIF']::theme_fiche[], ARRAY['Trier', 'Coopérer', 'Reconnaître les couleurs']::text[], ARRAY['Balles de couleur', 'Bacs', 'Images de couleur']::text[], 'PRÉPARATION
Répands les balles dans l’espace et place une image de couleur sur chaque bac.

DÉROULEMENT
1. Raconte qu’un coup de vent a tout mélangé.
2. Les enfants rapportent une balle à la fois dans le bon bac.
3. Tout le groupe range avant la fin de la chanson.
4. On vérifie ensemble chaque bac.
5. On recommence en portant la balle sans les mains.

SÉCURITÉ
Balles d’au moins 5 cm de diamètre.'),
  ('be2303bb-954e-59cd-a906-6091be0a8668', 234, 'Le relais de l’éponge', 'SPORTIF', NULL, 5, 14, 15, 8, 30, 'EXTERIEUR', true, ARRAY['SPORTIF', 'COOPERATION']::theme_fiche[], ARRAY['Coopérer', 'Vitesse', 'Se rafraîchir']::text[], ARRAY['Grosses éponges', 'Seaux', 'Bouteilles vides']::text[], 'PRÉPARATION
Un seau plein au départ, une bouteille vide à 10 m pour chaque équipe.

DÉROULEMENT
1. Le premier trempe l’éponge, court et la presse au-dessus de la bouteille.
2. Il revient donner l’éponge au suivant.
3. La première équipe qui remplit sa bouteille gagne.

VARIANTE
L’éponge se passe de main en main au-dessus de la tête, dans une file immobile.

SÉCURITÉ
Joue sur l’herbe, avec des chaussures.'),
  ('c0b33be6-5264-514f-a4ea-8d4fc1fc6099', 235, 'La promenade des sons de la nuit', 'VEILLEE', NULL, 7, 15, 40, 5, 20, 'EXTERIEUR', false, ARRAY['NATURE', 'CALME']::theme_fiche[], ARRAY['Écoute', 'Apprivoiser l’obscurité', 'Découvrir la nature']::text[], ARRAY['Lampes torches', 'Gilets visibles']::text[], 'PRÉPARATION
Repère de jour un sentier court et sûr. Place un adulte devant et un derrière.

DÉROULEMENT
1. Marchez en silence, lampes éteintes si le sentier le permet.
2. Arrêtez-vous à trois endroits et écoutez une minute.
3. Chacun compte les sons différents sur ses doigts.
4. Les mains en coupe derrière les oreilles, écoutez de nouveau : que se passe-t-il ?
5. Au retour, dessinez la carte des sons.

SÉCURITÉ
Compte les enfants avant, pendant et après. Évite les bords de route et d’eau, et les jours de chasse.'),
  ('c0c74c36-4449-59df-a834-d9f9241fa004', 236, 'Le carnet relié à la ficelle', 'MANUEL', NULL, 7, 15, 45, 2, 18, 'INTERIEUR', false, ARRAY['CREATIF', 'CALME']::theme_fiche[], ARRAY['Précision', 'Suivre des étapes', 'Créer un objet utile']::text[], ARRAY['Feuilles', 'Carton léger', 'Ficelle', 'Aiguille à bout rond', 'Perforatrice', 'Papier décoré']::text[], 'PRÉPARATION
Compte huit feuilles et une couverture par carnet.

DÉROULEMENT
1. Plie les feuilles en deux et glisse-les dans la couverture.
2. Un adulte perce trois trous dans le pli.
3. Passe la ficelle par le trou du milieu, puis par celui du haut, puis par celui du bas, et reviens au milieu.
4. Fais un double nœud autour du grand fil central.
5. Décore la couverture.
6. Écris une première page dès aujourd’hui.'),
  ('c1fc9128-19de-5e2d-a8f4-b4106f5e2c14', 237, 'Le pont de papier', 'AUTRE', 'Défi de construction', 7, 15, 40, 4, 24, 'INTERIEUR', true, ARRAY['COOPERATION', 'LOGIQUE', 'DECOUVERTE']::theme_fiche[], ARRAY['Expérimenter', 'Coopérer', 'Persévérer']::text[], ARRAY['Feuilles', 'Ruban adhésif', 'Pièces ou billes', 'Livres']::text[], 'PRÉPARATION
Place deux piles de livres à 30 cm l’une de l’autre pour chaque équipe.

DÉROULEMENT
1. Avec cinq feuilles et 30 cm de ruban, chaque équipe construit un pont.
2. Le pont est posé sur les livres, sans y être collé.
3. On ajoute les pièces une par une jusqu’à ce qu’il cède.
4. On compare les formes : plis, rouleaux, arches.
5. Chaque équipe améliore son pont pour un second essai.'),
  ('c2823903-5220-502c-aabf-bf506a457e30', 238, 'La chaîne des pompiers', 'JEU', NULL, 5, 15, 20, 10, 40, 'EXTERIEUR', true, ARRAY['COOPERATION', 'SPORTIF']::theme_fiche[], ARRAY['Coopérer', 'Rythme', 'Se rafraîchir']::text[], ARRAY['Gobelets ou petits seaux', 'Une grande bassine', 'Une bassine vide']::text[], 'PRÉPARATION
Chaque équipe forme une ligne entre la bassine pleine et la bassine vide.

DÉROULEMENT
1. Les seaux passent de main en main jusqu’au bout.
2. Le dernier verse et court ramener le seau vide au départ.
3. Tout le monde avance d’une place.
4. Après 5 minutes, on mesure la hauteur d’eau.
5. On cherche un meilleur rythme et on recommence.

VARIANTE
Les gobelets sont percés de petits trous.

SÉCURITÉ
Sol en herbe, seaux légers, bassines surveillées et vidées. L’eau sert ensuite à arroser le jardin.'),
  ('c389b9c8-3b92-542b-af8a-047c1fd0f092', 239, 'Le parcours de l’ourson', 'SPORTIF', NULL, 3, 6, 25, 4, 16, 'PARTOUT', false, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Motricité', 'Équilibre', 'Prendre confiance en soi']::text[], ARRAY['Tapis', 'Cerceaux', 'Bancs bas', 'Tunnel', 'Peluche']::text[], 'PRÉPARATION
Installe cinq passages simples et raconte l’histoire de l’ourson qui rentre chez lui.

DÉROULEMENT
1. On fait un premier tour lentement, tous ensemble.
2. L’enfant rampe dans la grotte, saute dans les flaques, marche sur le tronc et roule dans l’herbe.
3. À la fin, il fait un câlin à l’ourson, puis recommence.
4. Au troisième tour, chacun transporte l’ourson.
5. On termine allongés, en respirant doucement.

SÉCURITÉ
Un adulte à côté du passage en hauteur. Tapis de réception, et bancs à moins de 30 cm du sol.'),
  ('c4d1ff5e-ba54-5f01-a20d-ded682c4284e', 240, 'La bataille navale sur papier', 'JEU', NULL, 7, 16, 25, 2, 20, 'INTERIEUR', false, ARRAY['LOGIQUE', 'CALME']::theme_fiche[], ARRAY['Se repérer dans l’espace', 'Logique', 'Patience']::text[], ARRAY['Feuilles quadrillées', 'Crayons']::text[], 'PRÉPARATION
Chacun trace deux grilles de dix cases sur dix, avec des lettres et des chiffres.

DÉROULEMENT
1. Chaque joueur place en secret cinq bateaux de 5, 4, 3, 3 et 2 cases.
2. À tour de rôle, on annonce une case : « B7 ».
3. L’adversaire répond « à l’eau », « touché » ou « coulé ».
4. On note les coups sur la deuxième grille.
5. Le premier qui coule toute la flotte gagne.'),
  ('c5fb4a14-a9b7-58b2-aa47-342f5fc79f8e', 241, 'Le tableau de sable coloré', 'MANUEL', NULL, 4, 11, 40, 2, 16, 'INTERIEUR', false, ARRAY['CREATIF', 'CALME']::theme_fiche[], ARRAY['Motricité fine', 'Patience', 'Créativité']::text[], ARRAY['Sable fin', 'Craies de couleur', 'Carton', 'Colle', 'Pinceaux', 'Pots']::text[], 'PRÉPARATION
Frotte des craies dans le sable pour le colorer. Prépare un pot par couleur.

DÉROULEMENT
1. Dessine de grandes formes simples.
2. Encolle une seule zone.
3. Verse le sable de la couleur choisie.
4. Attends une minute et fais retomber le surplus dans le pot.
5. Passe à la zone suivante.
6. Laisse sécher à plat.

SÉCURITÉ
On ne souffle pas sur le sable, pour protéger les yeux.'),
  ('c77e8a71-af26-5c19-a939-8fc417424bc8', 242, 'Les petites œuvres de la nature', 'AUTRE', 'Land art', 5, 17, 60, 2, 30, 'EXTERIEUR', false, ARRAY['NATURE', 'CREATIF', 'CALME']::theme_fiche[], ARRAY['Créativité', 'Observation', 'Respecter la nature']::text[], ARRAY['Appareil photo']::text[], 'PRÉPARATION
Montre deux ou trois formes simples : spirale, cercle, dégradé de couleurs.

DÉROULEMENT
1. Chacun ramasse au sol feuilles, bâtons, pierres et pommes de pin.
2. Seul ou à deux, on compose une œuvre par terre.
3. Il est interdit d’utiliser de la colle ou de la ficelle.
4. Le groupe visite l’exposition, et chaque artiste donne son titre.
5. On prend une photo et on laisse le vent finir le travail.

SÉCURITÉ
Rien n’est arraché à une plante vivante. Remets en place les grosses pierres, qui abritent des animaux.'),
  ('c87730b2-3c8d-54bf-a1b1-4982801c7267', 243, 'Les marionnettes à chaussettes', 'MANUEL', NULL, 5, 12, 60, 2, 16, 'INTERIEUR', false, ARRAY['CREATIF', 'EXPRESSION']::theme_fiche[], ARRAY['Imagination', 'Créativité', 'S’exprimer']::text[], ARRAY['Chaussettes propres', 'Boutons', 'Laine', 'Feutrine', 'Colle à tissu']::text[], 'PRÉPARATION
Demande aux familles des chaussettes seules, propres.

DÉROULEMENT
1. Enfile la chaussette et repère où placer la bouche et les yeux.
2. Retire-la, glisse un carton dedans et colle les éléments.
3. Ajoute cheveux, oreilles ou moustache.
4. Pendant le séchage, invente son prénom, sa voix et son caractère.
5. Par deux, présentez une rencontre entre vos marionnettes.

SÉCURITÉ
Avec les moins de 6 ans, remplace les boutons par de la feutrine. Pas de colle chaude pour les enfants.'),
  ('c98750b7-dcd2-5892-a5d2-facf1776ec89', 244, 'La tempête en mer', 'JEU', NULL, 4, 10, 10, 8, 40, 'PARTOUT', false, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Écoute', 'Réagir vite', 'Mémoriser']::text[], ARRAY['Craies ou plots']::text[], 'PRÉPARATION
Trace un grand rectangle : c’est le bateau. Montre l’avant, l’arrière, bâbord (à gauche) et tribord (à droite).

DÉROULEMENT
1. Le capitaine donne un ordre, et tout le monde l’exécute.
2. « À bâbord », « à tribord », « à l’avant », « à l’arrière » : on court de ce côté.
3. « Vague ! » : on saute. « Requin ! » : on se met par deux, dos à dos. « Au lit ! » : on s’allonge.
4. Le capitaine accélère et tente de surprendre l’équipage.

VARIANTE
Chaque enfant invente un ordre et son geste.'),
  ('c9ab061c-6be0-57f7-afe2-73f2f88acc37', 245, 'La peinture propre dans un sac', 'MANUEL', NULL, 3, 6, 20, 1, 12, 'INTERIEUR', false, ARRAY['CREATIF', 'CALME', 'DECOUVERTE']::theme_fiche[], ARRAY['Découvrir les couleurs', 'Motricité fine', 'Expérimenter']::text[], ARRAY['Sacs congélation solides', 'Peinture', 'Ruban adhésif large']::text[], 'PRÉPARATION
Verse deux noisettes de peinture de couleurs différentes dans chaque sac. Chasse l’air, ferme et scotche tout le tour.

DÉROULEMENT
1. Pose le sac à plat et scotche-le sur la table ou contre une vitre.
2. L’enfant étale la peinture à travers le plastique avec ses doigts.
3. Il trace des ronds, des vagues, la première lettre de son prénom.
4. Les couleurs se mélangent : laquelle apparaît ?
5. On lisse et on recommence.

SÉCURITÉ
Un adulte garde les sacs plastique et les range après l’activité.'),
  ('ca0ecf19-6346-5bd2-a667-73a218df3b2d', 246, 'Les cinq zones', 'SPORTIF', NULL, 8, 15, 25, 10, 20, 'PARTOUT', true, ARRAY['SPORTIF', 'LOGIQUE']::theme_fiche[], ARRAY['Occuper l’espace', 'Stratégie', 'Coopérer']::text[], ARRAY['Un ballon', '5 cerceaux', 'Chasubles']::text[], 'PRÉPARATION
Répartis cinq cerceaux sur le terrain.

DÉROULEMENT
1. Pour marquer, une équipe doit faire une passe à un coéquipier qui a un pied dans un cerceau.
2. On ne marque pas deux fois de suite dans le même cerceau.
3. On ne court pas avec le ballon.
4. Il est interdit d’attendre dans un cerceau plus de 3 secondes.
5. L’équipe qui arrive à 10 points gagne.'),
  ('cb450c6d-70a1-59cc-aba7-ceae7eb53672', 247, 'La balle assise', 'SPORTIF', NULL, 7, 13, 15, 10, 30, 'PARTOUT', false, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Viser', 'Esquiver', 'S’entraider']::text[], ARRAY['Un ballon en mousse']::text[], 'PRÉPARATION
Délimite un terrain. Pas d’équipes : chacun joue pour soi.

DÉROULEMENT
1. Le joueur qui a le ballon peut faire trois pas, puis il tire sur les autres.
2. Un joueur touché s’assoit là où il est.
3. S’il attrape le ballon ou touche un joueur debout en restant assis, il se relève.
4. Attraper le ballon de volée ne compte pas comme une touche.
5. Le dernier debout gagne.

VARIANTE
Un joueur debout peut choisir de faire une passe à un joueur assis pour le libérer.

SÉCURITÉ
Ballon en mousse, tirs sous les épaules.'),
  ('cd3f44a4-cfd2-5d28-a592-69491d93651b', 248, 'Le mölkky', 'SPORTIF', NULL, 6, 17, 30, 2, 12, 'EXTERIEUR', true, ARRAY['SPORTIF', 'LOGIQUE']::theme_fiche[], ARRAY['Compter', 'Viser', 'Stratégie']::text[], ARRAY['Un mölkky ou 12 bouteilles numérotées']::text[], 'PRÉPARATION
Dresse les quilles numérotées de 1 à 12, serrées, à 3 ou 4 m de la ligne de lancer.

DÉROULEMENT
1. Chacun son tour, on lance le bâton sur les quilles.
2. Une seule quille tombée rapporte son numéro. Plusieurs quilles tombées rapportent le nombre de quilles.
3. On relève chaque quille à l’endroit où elle est tombée.
4. Il faut arriver à 50 exactement : si l’on dépasse, on revient à 25.
5. Trois lancers sans rien toucher de suite éliminent un joueur.

SÉCURITÉ
On lance par en dessous, et on ne relève les quilles qu’une fois le lancer terminé.'),
  ('cf309fbf-fde2-5940-a27f-8fef278fe01c', 249, 'La clairière propre', 'AUTRE', 'Écocitoyenneté', 7, 17, 60, 6, 40, 'EXTERIEUR', true, ARRAY['NATURE', 'COOPERATION']::theme_fiche[], ARRAY['Protéger la nature', 'Coopérer', 'Prendre des responsabilités']::text[], ARRAY['Gants', 'Sacs de tri', 'Pinces', 'Balance']::text[], 'PRÉPARATION
Choisis une zone sans danger et préviens la mairie pour la collecte.

DÉROULEMENT
1. Les équipes ramassent les déchets pendant 30 minutes.
2. Elles les trient sur une bâche.
3. On pèse chaque tas et on estime le temps que met chaque matière à disparaître.
4. Le groupe choisit un message et fabrique une affiche.
5. On prend une photo de la clairière propre.

SÉCURITÉ
Gants obligatoires. Les enfants ne touchent ni verre, ni seringue, ni objet inconnu : ils appellent un adulte. On reste loin de la route.'),
  ('d1e50cd8-8b54-59a5-a813-5c4d665e0bdd', 250, 'Le sudoku des couleurs', 'AUTRE', 'Énigmes', 6, 13, 30, 1, 24, 'INTERIEUR', false, ARRAY['LOGIQUE', 'CALME']::theme_fiche[], ARRAY['Logique', 'Concentration', 'Persévérer']::text[], ARRAY['Grilles de 4 sur 4', 'Jetons de 4 couleurs']::text[], 'PRÉPARATION
Trace une grille de quatre cases sur quatre, partagée en quatre carrés.

DÉROULEMENT
1. Chaque couleur apparaît une seule fois par ligne, par colonne et par carré.
2. Commence avec six jetons déjà placés.
3. Le joueur complète la grille en expliquant ses choix.
4. Il crée une grille pour un autre et vérifie qu’elle a une solution.
5. Les plus grands passent à six cases sur six.'),
  ('d1ee7596-08bc-5099-a52e-96ae7e1aeef9', 251, 'Les fleurs en papier crépon', 'MANUEL', NULL, 6, 14, 40, 2, 20, 'INTERIEUR', false, ARRAY['CREATIF', 'CALME']::theme_fiche[], ARRAY['Motricité fine', 'Patience', 'Décorer']::text[], ARRAY['Papier crépon', 'Tiges de bois', 'Ruban adhésif vert', 'Ciseaux']::text[], 'PRÉPARATION
Coupe des bandes de crépon de 6 cm sur 50 cm.

DÉROULEMENT
1. Découpe des vagues le long d’un bord de la bande.
2. Étire doucement chaque vague avec les pouces pour lui donner du volume.
3. Enroule le bas de la bande autour de la tige en fronçant.
4. Serre avec du ruban vert et descends le long de la tige.
5. Ajoute une feuille.
6. Réunissez toutes les fleurs en un bouquet de groupe.'),
  ('d23bb28f-b9e0-5cb1-afc8-505771f75f8a', 252, 'La balle nommée', 'JEU', NULL, 6, 13, 10, 8, 25, 'EXTERIEUR', false, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Apprendre les prénoms', 'Réagir vite']::text[], ARRAY['Un ballon en mousse']::text[], 'PRÉPARATION
Le groupe se place en cercle serré. Un joueur a le ballon au centre.

DÉROULEMENT
1. Il lance le ballon en l’air en criant un prénom.
2. Le joueur appelé le rattrape. S’il y arrive avant le rebond, il relance en appelant quelqu’un d’autre.
3. Sinon, il ramasse le ballon et crie « Stop ! » : tout le monde se fige.
4. Il fait trois pas et tente de toucher un joueur, qui devient alors lanceur.

SÉCURITÉ
Ballon en mousse, tir sous les épaules.'),
  ('d259ec1d-eb7c-545a-a5e8-1969b098993f', 253, 'Le tribunal des absurdités', 'VEILLEE', NULL, 9, 17, 45, 8, 30, 'PARTOUT', false, ARRAY['EXPRESSION', 'LOGIQUE']::theme_fiche[], ARRAY['Argumenter', 'Improviser', 'S’amuser ensemble']::text[], ARRAY['Cartes d’accusation', 'Une cloche']::text[], 'PRÉPARATION
Écris des accusations farfelues : « a marché sur l’ombre du directeur », « ronfle en couleur ».

DÉROULEMENT
1. Un accusé volontaire tire sa carte.
2. Le procureur a une minute pour l’accuser, et l’avocat une minute pour le défendre.
3. Le public peut poser trois questions.
4. Le jury donne une peine drôle, comme parler en rimes pendant 2 minutes.
5. Les rôles changent à chaque affaire.

SÉCURITÉ
Les accusations restent imaginaires. On ne touche ni au physique ni à la vie privée.'),
  ('d40f28d4-672d-538f-ad00-ca0ecdc357ec', 254, 'Le jeu des mille objets', 'GRAND_JEU', NULL, 6, 14, 45, 8, 50, 'PARTOUT', true, ARRAY['LOGIQUE', 'COOPERATION', 'DECOUVERTE']::theme_fiche[], ARRAY['Imagination', 'Vitesse', 'S’organiser']::text[], ARRAY['Liste d’objets', 'Un sac par équipe']::text[], 'PRÉPARATION
Prépare une liste de vingt demandes ouvertes : quelque chose de rond, d’inutile, qui fait du bruit, plus vieux que l’animateur.

DÉROULEMENT
1. Les équipes ont 20 minutes pour réunir le plus d’objets possible.
2. Un même objet ne sert qu’une fois.
3. Chaque équipe présente ses choix au jury.
4. Un objet accepté vaut un point, une idée très originale en vaut deux.
5. Tout est remis à sa place avant le résultat : l’équipe qui range mal perd deux points.

SÉCURITÉ
On demande avant d’emprunter. Pas d’objets coupants, ni de fouille dans les affaires des autres.'),
  ('d4285c46-dcab-55a6-a063-06668a7d38f4', 255, 'La nuit des lucioles', 'GRAND_JEU', NULL, 8, 15, 45, 10, 40, 'EXTERIEUR', true, ARRAY['SPORTIF', 'NATURE', 'COOPERATION']::theme_fiche[], ARRAY['Discrétion', 'Oser', 'S’entraider']::text[], ARRAY['Lampes torches', 'Bracelets lumineux', 'Plots lumineux']::text[], 'PRÉPARATION
Fais visiter le terrain de jour. Installe un phare au centre et marque les limites avec des lumières.

DÉROULEMENT
1. Les lucioles, un bracelet au poignet, partent d’un côté du terrain.
2. Elles doivent rejoindre le phare sans être éclairées.
3. Les gardiens restent à leur poste et n’allument leur lampe que 2 secondes à la fois.
4. Une luciole éclairée qui entend son prénom repart au départ.
5. On compte les lucioles arrivées, puis on échange les rôles.

SÉCURITÉ
Terrain plat et fermé, enfants comptés avant et après, lampes jamais dirigées vers les yeux. Joue par deux avec ceux qui ont peur.'),
  ('d46b5e95-af2f-5a11-a1d3-d06430040df0', 256, 'Le parcours de l’agent secret', 'SPORTIF', NULL, 5, 12, 30, 5, 24, 'PARTOUT', false, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Motricité', 'Se dépasser', 'Contrôler ses gestes']::text[], ARRAY['Plots', 'Cordes', 'Cerceaux', 'Tapis', 'Laine']::text[], 'PRÉPARATION
Installe huit ateliers : ramper, sauter, slalomer, marcher en équilibre, viser, passer entre des fils de laine.

DÉROULEMENT
1. Fais une démonstration lente du parcours.
2. Chaque agent part 20 secondes après le précédent.
3. Il se chronomètre une première fois, puis essaie d’améliorer son propre temps.
4. Toucher un fil ajoute 5 secondes.

VARIANTE
À la fin, une mission de mémoire : retrouver cinq objets vus pendant le parcours.

SÉCURITÉ
Fils de laine fins, tendus assez bas et loin des zones de course. Un adulte se tient à l’atelier d’équilibre.'),
  ('d47a08c1-665e-589b-a267-3e62143088a8', 257, 'Le parcours de la fourmi', 'SPORTIF', NULL, 4, 9, 20, 6, 20, 'PARTOUT', false, ARRAY['SPORTIF', 'COOPERATION']::theme_fiche[], ARRAY['Porter à plusieurs', 'Coopérer', 'Motricité']::text[], ARRAY['Cartons légers', 'Draps', 'Plots']::text[], 'PRÉPARATION
Des cartons de tailles variées sont à un bout du terrain. La fourmilière est à l’autre bout.

DÉROULEMENT
1. Les fourmis rapportent les cartons à la fourmilière.
2. Les gros cartons se portent à deux ou à trois.
3. On passe sous un pont, puis autour des plots.
4. Une fois tout rapporté, le groupe construit la plus haute fourmilière possible.

SÉCURITÉ
Cartons vides et sans agrafes.'),
  ('d585e301-369a-5517-aca4-085bc09d442c', 258, 'Les petits lapins dans leur terrier', 'JEU', NULL, 3, 6, 10, 6, 20, 'PARTOUT', false, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Écoute', 'Réagir à un signal', 'Se repérer dans l’espace']::text[], ARRAY['Cerceaux', 'Tambourin']::text[], 'PRÉPARATION
Un cerceau par lapin, réparti dans l’espace.

DÉROULEMENT
1. Les lapins sautillent partout au son du tambourin.
2. Quand le tambourin s’arrête, le renard arrive : chacun rentre dans un terrier.
3. On change d’allure : tout doucement, très vite, sur la pointe des pieds.
4. Ensuite, deux lapins partagent le même terrier.'),
  ('d58a8b9e-605d-52bd-a04f-22797a92ff48', 259, 'La tour la plus haute', 'JEU', NULL, 7, 17, 30, 6, 30, 'INTERIEUR', true, ARRAY['COOPERATION', 'LOGIQUE', 'CREATIF']::theme_fiche[], ARRAY['Coopérer', 'Imaginer', 'Tester et recommencer']::text[], ARRAY['20 spaghettis crus', '1 m de ruban adhésif', '1 m de ficelle', 'Une guimauve']::text[], 'PRÉPARATION
Chaque équipe de quatre reçoit le même matériel.

DÉROULEMENT
1. Les équipes ont 18 minutes pour construire une tour qui tient seule.
2. La guimauve entière doit être au sommet.
3. On ne peut pas coller la tour au plafond ni la tenir.
4. Au signal, on lâche tout et on mesure les tours debout.
5. Chaque équipe explique ce qu’elle referait autrement.

VARIANTE
Avec du papier journal et du ruban adhésif, la tour doit porter une balle.'),
  ('d5d8602f-2b2e-50e9-a524-449b1b332265', 260, 'Le base-ball au pied', 'SPORTIF', NULL, 7, 15, 40, 10, 24, 'EXTERIEUR', true, ARRAY['SPORTIF', 'COOPERATION']::theme_fiche[], ARRAY['Courir', 'Lancer', 'Comprendre une règle collective']::text[], ARRAY['Un ballon', '4 bases ou cerceaux', 'Plots']::text[], 'PRÉPARATION
Place quatre bases en losange, à 12 ou 15 m l’une de l’autre. Une équipe attaque, l’autre se répartit sur le terrain.

DÉROULEMENT
1. Le lanceur fait rouler le ballon vers le joueur en attaque, qui le frappe du pied.
2. Il court de base en base et peut s’arrêter sur l’une d’elles.
3. Il est éliminé si le ballon est attrapé de volée, ou si un défenseur, ballon en main, touche la base où il court avant lui.
4. Un tour complet vaut un point.
5. Après trois éliminations, on échange les rôles.

VARIANTE
Avec les plus jeunes : tout le monde tire une fois, puis on change.

SÉCURITÉ
Le ballon ne se lance jamais sur le coureur.'),
  ('d5d86ced-c98e-53fe-a9a1-878d13d54d0d', 261, 'Le golf en équipe', 'SPORTIF', NULL, 6, 15, 40, 4, 20, 'EXTERIEUR', true, ARRAY['SPORTIF', 'CALME']::theme_fiche[], ARRAY['Précision', 'Imagination', 'Patience']::text[], ARRAY['Balles', 'Crosses ou bâtons', 'Seaux ou cerceaux', 'Objets de récupération']::text[], 'PRÉPARATION
Chaque équipe construit deux trous avec des objets trouvés : rampes, tunnels, virages.

DÉROULEMENT
1. Les équipes présentent leurs trous et leurs règles.
2. Tout le monde fait le parcours en comptant ses coups.
3. Au bout de sept coups sur un trou, on passe au suivant.
4. Le plus petit total gagne, et le groupe vote pour le plus beau trou.

SÉCURITÉ
On ne lève pas la crosse au-dessus du genou et on attend que le trou soit libre.'),
  ('d75e8d8b-6a5a-5506-aa8c-c208be0a4d69', 262, 'La soirée casino sans argent', 'VEILLEE', NULL, 10, 17, 75, 12, 60, 'INTERIEUR', false, ARRAY['LOGIQUE', 'DECOUVERTE']::theme_fiche[], ARRAY['Calculer', 'Fair-play', 'Garder son calme']::text[], ARRAY['Jetons', 'Cartes', 'Dés', 'Tables']::text[], 'PRÉPARATION
Installe cinq tables : dés, vingt-et-un, roue, course de petits chevaux, adresse. Chaque joueur reçoit le même nombre de jetons.

DÉROULEMENT
1. Les joueurs passent de table en table.
2. Personne n’est ruiné : un défi permet de regagner dix jetons.
3. Un croupier explique les probabilités à chaque table.
4. À la fin, les jetons s’échangent contre des titres amusants.
5. Discutez : pourquoi la banque finit-elle toujours par gagner ?

SÉCURITÉ
Jetons sans valeur. Profites-en pour parler des risques des jeux d’argent, interdits aux mineurs.'),
  ('d7900aff-3b9b-5ea0-a350-daa124120bdf', 263, 'Les sauts à la corde collectifs', 'SPORTIF', NULL, 7, 16, 20, 5, 20, 'PARTOUT', false, ARRAY['SPORTIF', 'COOPERATION']::theme_fiche[], ARRAY['Rythme', 'Se synchroniser', 'Persévérer']::text[], ARRAY['Une longue corde']::text[], 'PRÉPARATION
Deux personnes font tourner la corde lentement et régulièrement.

DÉROULEMENT
1. Chacun apprend d’abord à entrer, à sauter une fois et à sortir.
2. On fait ensuite entrer les joueurs un par un.
3. Le groupe compte les sauts réussis tous ensemble.
4. On note le record et on essaie de le battre dans la semaine.

VARIANTE
Traverser la corde sans sauter, juste en choisissant le bon moment.'),
  ('d7b974b6-d281-561d-a319-7fffc2428331', 264, 'Le petit bac', 'JEU', NULL, 7, 17, 25, 2, 24, 'INTERIEUR', false, ARRAY['LOGIQUE', 'DECOUVERTE']::theme_fiche[], ARRAY['Vocabulaire', 'Vitesse', 'Culture générale']::text[], ARRAY['Feuilles', 'Crayons']::text[], 'PRÉPARATION
Choisissez ensemble six catégories : animal, pays, métier, plat, prénom, objet du centre.

DÉROULEMENT
1. On tire une lettre au sort.
2. Chacun écrit un mot par catégorie commençant par cette lettre.
3. Le premier qui a fini dit « Stop ! », et les autres ont encore dix secondes.
4. Un mot unique vaut deux points, un mot commun un point.
5. En cas de doute, le groupe vote.

VARIANTE
Avec les plus jeunes, on joue en équipes et on accepte les dessins.'),
  ('d7d72d52-8b5d-5b8c-a7f6-40a0808efec7', 265, 'La tague partenaire', 'JEU', NULL, 7, 14, 10, 10, 30, 'PARTOUT', false, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Réagir vite', 'Regarder autour de soi']::text[], ARRAY[]::text[], 'PRÉPARATION
Les joueurs se mettent par deux, bras dessus bras dessous, bien répartis sur le terrain. Une paire se sépare : un chasseur et un chassé.

DÉROULEMENT
1. Le chasseur poursuit le chassé entre les paires.
2. Pour se protéger, le chassé prend le bras d’un joueur.
3. Le joueur à l’autre bout de la paire doit alors partir : c’est lui le nouveau chassé.
4. Si le chassé est touché, les rôles s’inversent.

VARIANTE
Le joueur qui part devient chasseur, et l’ancien chasseur se fait poursuivre.'),
  ('d7f0dce8-4797-5e34-aff0-4cc336bfe596', 266, 'Le tie-dye', 'MANUEL', NULL, 7, 17, 75, 2, 16, 'EXTERIEUR', false, ARRAY['CREATIF', 'DECOUVERTE']::theme_fiche[], ARRAY['Créativité', 'Découvrir une technique', 'Patience']::text[], ARRAY['T-shirts en coton blanc', 'Teinture textile', 'Élastiques', 'Gants', 'Sacs plastique']::text[], 'PRÉPARATION
Suis la notice de la teinture. Protège le sol et les vêtements. Écris le prénom sur chaque étiquette.

DÉROULEMENT
1. Mouille le t-shirt et essore-le bien.
2. Pose-le à plat, pince le centre et tourne pour former un escargot.
3. Place trois élastiques en étoile.
4. Applique une couleur par part, sur les deux faces.
5. Range-le dans un sac fermé pendant la durée indiquée, souvent une nuit.
6. Rince à l’eau froide jusqu’à ce qu’elle soit claire.

SÉCURITÉ
Gants et tabliers pour tous. La poudre se prépare par un adulte, sans les enfants.'),
  ('d8bbf2d6-e8dd-52a6-ab98-04e82aec7101', 267, 'La grande foire aux enchères', 'GRAND_JEU', NULL, 8, 16, 60, 12, 50, 'INTERIEUR', true, ARRAY['LOGIQUE', 'COOPERATION']::theme_fiche[], ARRAY['Gérer un budget', 'Négocier', 'Prendre des risques']::text[], ARRAY['Billets de jeu', 'Objets ou défis cachés', 'Un marteau']::text[], 'PRÉPARATION
Prépare vingt lots dans des sacs : bonus, défis, objets drôles, pièges. Donne 500 pièces par équipe.

DÉROULEMENT
1. Le commissaire décrit chaque lot de façon mystérieuse.
2. Les équipes enchérissent.
3. Le lot est ouvert aussitôt : bonus à garder ou défi à faire sur scène.
4. Un défi réussi rapporte des pièces.
5. À la fin, l’équipe la plus riche gagne, et les lots se comptent dans sa fortune.

SÉCURITÉ
Argent fictif uniquement.'),
  ('d9488679-b0b4-57c9-a787-61720be6bfd2', 268, 'Le basket des cerceaux humains', 'SPORTIF', NULL, 6, 12, 20, 8, 16, 'PARTOUT', true, ARRAY['SPORTIF', 'COOPERATION']::theme_fiche[], ARRAY['Viser', 'Coopérer']::text[], ARRAY['Un ballon en mousse', '2 cerceaux', 'Chasubles']::text[], 'PRÉPARATION
Dans chaque équipe, un joueur est le panier : il tient un cerceau devant lui, au fond du terrain adverse, dans une bande de 2 m.

DÉROULEMENT
1. Les joueurs avancent par passes ou en dribblant.
2. Pour marquer, il faut lancer le ballon dans le cerceau. Le panier peut se déplacer sur sa bande pour aider.
3. Aucun défenseur n’entre dans la bande.
4. On change de panier à chaque point.'),
  ('da457bb7-ed0c-57b5-a04e-523160ad8ef6', 269, 'La météo intérieure', 'AUTRE', 'Temps calme', 4, 17, 10, 4, 25, 'PARTOUT', false, ARRAY['CALME', 'EXPRESSION']::theme_fiche[], ARRAY['Nommer ses émotions', 'Écoute', 'Respecter les autres']::text[], ARRAY['Cartes météo dessinées']::text[], 'PRÉPARATION
Dessine des cartes : grand soleil, nuages, pluie, orage, arc-en-ciel, brouillard.

DÉROULEMENT
1. Le groupe s’assoit en cercle.
2. Chacun choisit la carte qui ressemble à son humeur du moment.
3. Ceux qui le veulent expliquent leur choix.
4. On écoute sans commenter ni se moquer.
5. Refais le tour en fin de journée pour voir ce qui a changé.

SÉCURITÉ
Personne n’est obligé de s’expliquer. Si un enfant inquiète, parle-lui à part et préviens le directeur.'),
  ('db91ae7f-4316-5437-a204-fbf16af2a557', 270, 'Le prénom en geste', 'JEU', NULL, 4, 12, 10, 6, 25, 'PARTOUT', false, ARRAY['EXPRESSION']::theme_fiche[], ARRAY['Apprendre les prénoms', 'S’exprimer avec son corps', 'Mémoriser']::text[], ARRAY[]::text[], 'PRÉPARATION
Le groupe se met debout en cercle.

DÉROULEMENT
1. Chacun dit son prénom avec un geste.
2. Tout le groupe répète le prénom et le geste.
3. Au deuxième tour, on fait seulement le geste : les autres disent le prénom.
4. Pour finir, un joueur enchaîne plusieurs gestes et le groupe traduit.'),
  ('dbecd55d-e3c0-5b1b-a8f1-4912806e2840', 271, 'Le ballon château', 'SPORTIF', NULL, 6, 13, 20, 8, 24, 'PARTOUT', true, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Viser', 'Faire circuler le ballon', 'Coopérer']::text[], ARRAY['Un ballon en mousse', '5 quilles ou bouteilles vides']::text[], 'PRÉPARATION
Au centre d’un cercle de 6 m, empile ou dresse les quilles. Une équipe défend le château, l’autre est autour du cercle.

DÉROULEMENT
1. Les attaquants se passent le ballon et tirent pour renverser les quilles.
2. Les défenseurs bloquent avec les mains ou les pieds, sans toucher le château.
3. Une quille tombée ne se relève pas.
4. On chronomètre le temps de résistance, puis on échange les rôles.

VARIANTE
Avec deux ballons, l’attaque devient plus rapide.'),
  ('e01474bf-442e-5e56-a18d-ac64b4ec5376', 272, 'Les ombres', 'JEU', NULL, 5, 11, 10, 6, 25, 'EXTERIEUR', false, ARRAY['SPORTIF', 'NATURE']::theme_fiche[], ARRAY['Se dépenser', 'Observation']::text[], ARRAY[]::text[], 'PRÉPARATION
Joue un jour de soleil, plutôt le matin ou en fin d’après-midi, quand les ombres sont longues.

DÉROULEMENT
1. Le chasseur poursuit les autres en essayant de marcher sur leur ombre.
2. Un joueur dont l’ombre est touchée devient chasseur.
3. On peut se cacher dans une zone d’ombre, mais pas plus de 5 secondes.

VARIANTE
Tous chasseurs : chacun compte combien d’ombres il a touchées en une minute.

SÉCURITÉ
Casquette et eau à portée de main.'),
  ('e0349242-741f-5ea1-afbb-90645fb7af5a', 273, 'Le foot en duo', 'SPORTIF', NULL, 7, 14, 20, 8, 16, 'EXTERIEUR', true, ARRAY['SPORTIF', 'COOPERATION']::theme_fiche[], ARRAY['Coopérer', 'Se synchroniser']::text[], ARRAY['Un ballon léger', 'Foulards', '4 plots']::text[], 'PRÉPARATION
Les joueurs se mettent par deux et tiennent chacun un bout du même foulard.

DÉROULEMENT
1. On joue au football sur un petit terrain sans gardien.
2. Si un binôme lâche son foulard, il ne peut plus toucher le ballon avant de l’avoir repris.
3. Un but compte quand les deux joueurs du binôme sont dans le camp adverse.
4. Change les binômes à la mi-temps.

SÉCURITÉ
On tient le foulard, on ne l’attache jamais au poignet.'),
  ('e2045380-6da0-51b0-a1fb-b6ba4c6918cf', 274, 'Le moulin à vent en papier', 'MANUEL', NULL, 5, 12, 30, 2, 16, 'PARTOUT', false, ARRAY['CREATIF', 'DECOUVERTE']::theme_fiche[], ARRAY['Motricité fine', 'Suivre des étapes', 'Observation du vent']::text[], ARRAY['Papier épais', 'Attaches parisiennes', 'Pailles ou baguettes', 'Ciseaux', 'Crayons']::text[], 'PRÉPARATION
Prépare des carrés de 15 cm et trace les diagonales.

DÉROULEMENT
1. Décore les deux faces du carré.
2. Coupe le long des diagonales, en t’arrêtant à 2 cm du centre.
3. Rabats une pointe sur deux vers le centre sans marquer le pli.
4. Un adulte perce les pointes et le centre.
5. Passe l’attache et fixe le moulin à la baguette, sans trop serrer.
6. Sors chercher le vent.

SÉCURITÉ
Le perçage est fait par un adulte. Recouvre les pointes de l’attache avec du ruban adhésif.'),
  ('e4110a35-c72e-5f6e-a69b-5d0b311dd2d2', 275, 'Poules, renards, vipères', 'SPORTIF', NULL, 7, 14, 30, 15, 45, 'EXTERIEUR', true, ARRAY['SPORTIF', 'LOGIQUE']::theme_fiche[], ARRAY['Stratégie', 'Esprit d’équipe', 'Se dépenser']::text[], ARRAY['Foulards de 3 couleurs', 'Plots']::text[], 'PRÉPARATION
Forme trois équipes égales, chacune avec sa couleur et son camp en triangle, à au moins 20 m l’un de l’autre.

DÉROULEMENT
1. Les renards attrapent les poules, les poules attrapent les vipères, les vipères attrapent les renards.
2. Un joueur touché par son prédateur est conduit au camp de celui-ci et y forme une chaîne avec les autres prisonniers.
3. Un joueur libre de la même équipe délivre toute la chaîne en touchant son premier maillon.
4. Dans son propre camp, on ne peut pas être pris.
5. La partie s’arrête quand une équipe est entièrement prisonnière, ou au bout du temps prévu : l’équipe qui a le plus de joueurs libres gagne.

VARIANTE
Remplace les animaux par un thème du séjour : feu, eau, plante par exemple.

SÉCURITÉ
Pas de plaquage. Fais respecter une zone libre de 2 m autour des camps, sans guetter les sorties.'),
  ('e4ac22a4-7993-5f74-a252-d9e228dbd1c0', 276, 'Le ballon brûlant', 'JEU', NULL, 4, 12, 10, 8, 30, 'PARTOUT', false, ARRAY['MUSIQUE']::theme_fiche[], ARRAY['Réagir vite', 'Coordination', 'Écoute']::text[], ARRAY['Un ballon', 'Enceinte']::text[], 'PRÉPARATION
Les enfants forment un cercle, debout ou assis.

DÉROULEMENT
1. Pendant que la musique joue, le ballon passe de main en main, sans être lancé.
2. Quand la musique s’arrête, celui qui tient le ballon fait un petit gage choisi par le groupe.
3. Il devient responsable de la musique au tour suivant.

VARIANTE
Ajoute un deuxième ballon qui tourne dans l’autre sens.

SÉCURITÉ
Les gages restent drôles et jamais gênants. On peut toujours refuser.'),
  ('e6950360-0faa-5082-a1d7-3774e5f10e04', 277, 'Les détectives des traces', 'AUTRE', 'Découverte', 6, 13, 60, 4, 20, 'EXTERIEUR', false, ARRAY['NATURE', 'DECOUVERTE']::theme_fiche[], ARRAY['Observation', 'Déduire', 'Découvrir les animaux']::text[], ARRAY['Guide des traces', 'Règles', 'Plâtre', 'Bandes de carton', 'Eau']::text[], 'PRÉPARATION
Repère un chemin humide où des animaux passent.

DÉROULEMENT
1. Cherchez des empreintes, des plumes, des restes de repas.
2. Mesurez et dessinez chaque trace.
3. Comparez avec le guide et proposez un suspect.
4. Entourez une belle empreinte avec du carton et versez le plâtre.
5. Après 30 minutes, démoulez.
6. Racontez ce que l’animal faisait là.

SÉCURITÉ
On ne touche pas aux crottes ni aux animaux morts. Le plâtre se mélange avec un adulte.'),
  ('e71be080-daa3-5c20-af37-e722879de334', 278, 'Le train des couleurs', 'JEU', NULL, 3, 7, 15, 6, 24, 'PARTOUT', false, ARRAY['MUSIQUE', 'DECOUVERTE', 'COOPERATION']::theme_fiche[], ARRAY['Reconnaître les couleurs', 'Coopérer', 'Marcher ensemble']::text[], ARRAY['Cartes de couleur', 'Musique']::text[], 'PRÉPARATION
Colle une carte de couleur sur chaque enfant. Installe une gare par couleur.

DÉROULEMENT
1. Le train part avec l’animateur en locomotive.
2. À chaque gare, les enfants de cette couleur descendent ou montent.
3. Le train ralentit, accélère, passe sous un tunnel.
4. Quand tout le monde est monté, on chante.
5. Un enfant devient locomotive.'),
  ('eb159bc8-52dd-5e27-af7f-fdd4b12dd910', 279, 'Le jeu de dames voyageur', 'MANUEL', NULL, 7, 15, 60, 2, 16, 'INTERIEUR', false, ARRAY['CREATIF', 'LOGIQUE']::theme_fiche[], ARRAY['Précision', 'Créer un jeu', 'Stratégie']::text[], ARRAY['Tissu épais', 'Peinture textile', 'Règle', 'Bouchons', 'Ficelle']::text[], 'PRÉPARATION
Coupe des carrés de tissu de 30 cm.

DÉROULEMENT
1. Trace une grille de huit cases sur huit, de 3 cm chacune.
2. Peins une case sur deux.
3. Peins vingt-quatre bouchons, douze par couleur.
4. Fais un ourlet collé et glisse une ficelle pour transformer le plateau en sac.
5. Joue une partie pour l’essayer.'),
  ('eb69e428-8589-5c0d-ad74-35be93a06006', 280, 'La course en sac', 'SPORTIF', NULL, 5, 14, 15, 6, 24, 'EXTERIEUR', true, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Motricité', 'Équilibre', 'S’encourager']::text[], ARRAY['Sacs en toile solides', 'Plots']::text[], 'PRÉPARATION
Choisis un terrain en herbe. Trace un parcours de 10 m avec un plot à contourner.

DÉROULEMENT
1. Chaque joueur entre dans le sac et le tient à deux mains.
2. Il saute jusqu’au plot et revient passer le sac au suivant.
3. On ne court pas dans le sac : on saute à pieds joints.
4. L’équipe qui termine en premier gagne la manche.

SÉCURITÉ
Laisse 2 m entre les couloirs et un espace d’arrêt.'),
  ('ed4c0208-78d6-52d6-af5b-c4436b1a5069', 281, 'Les écureuils en cage', 'JEU', NULL, 5, 11, 15, 10, 31, 'PARTOUT', false, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Réagir vite', 'Se repérer dans l’espace', 'Écoute']::text[], ARRAY[]::text[], 'PRÉPARATION
Forme des groupes de trois : deux enfants se donnent les mains pour faire la cage, le troisième est l’écureuil à l’intérieur. Un écureuil n’a pas de cage.

DÉROULEMENT
1. Au signal « Écureuils ! », les écureuils changent de cage.
2. Celui qui n’en avait pas essaie d’en prendre une.
3. Au signal « Cages ! », les cages se défont et se reforment autour d’un autre écureuil.
4. Au signal « Tempête ! », tout le monde change de place et de rôle.

VARIANTE
Impose une façon de se déplacer : à cloche-pied, à reculons en marchant, en sautant.'),
  ('efce5dc2-9cf3-59da-a755-403e1c9edfc3', 282, 'La fusée à air en papier', 'MANUEL', NULL, 6, 13, 40, 2, 16, 'PARTOUT', false, ARRAY['CREATIF', 'DECOUVERTE']::theme_fiche[], ARRAY['Expérimenter', 'Viser', 'Comprendre l’air']::text[], ARRAY['Feuilles', 'Ruban adhésif', 'Pailles en papier', 'Ciseaux', 'Un mètre']::text[], 'PRÉPARATION
Prépare un pas de tir et une zone d’arrivée.

DÉROULEMENT
1. Enroule une bande de papier autour de la paille, sans serrer, et colle-la.
2. Ferme le haut du tube avec du ruban adhésif et ajoute des ailerons.
3. Glisse la fusée sur la paille et souffle d’un coup.
4. Mesure la distance.
5. Change une seule chose à la fois : longueur, ailerons, poids du nez.
6. Le groupe compare ce qui marche le mieux.

SÉCURITÉ
Une paille par enfant. On ne vise jamais quelqu’un, et tout le monde se place derrière la ligne de tir.'),
  ('f17076fb-9aca-51e5-a090-597eab77d094', 283, 'Minuit dans la bergerie', 'JEU', NULL, 4, 9, 15, 8, 30, 'PARTOUT', false, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Écoute', 'Réagir vite']::text[], ARRAY['Plots']::text[], 'PRÉPARATION
Un loup se place à un bout du terrain, les moutons à l’autre bout, derrière la ligne de leur bergerie.

DÉROULEMENT
1. Les moutons avancent en demandant « Loup, quelle heure est-il ? ».
2. Le loup répond une heure, et les moutons font autant de pas que le nombre annoncé.
3. Quand le loup répond « Minuit ! », il court après les moutons.
4. Un mouton touché avant sa bergerie devient loup avec lui.

VARIANTE
Les plus grands doivent faire les pas comme l’animal choisi par le loup.'),
  ('f23b6dfa-47ab-5cda-ab3b-28909c9c2b9c', 284, 'Le fort aux huit clés', 'GRAND_JEU', NULL, 7, 15, 120, 12, 60, 'PARTOUT', true, ARRAY['COOPERATION', 'LOGIQUE', 'SPORTIF']::theme_fiche[], ARRAY['Coopérer', 'Gérer son stress', 'Relever des défis']::text[], ARRAY['Clés en carton', 'Chronomètre', 'Matériel d’épreuves', 'Un coffre']::text[], 'PRÉPARATION
Prépare huit épreuves courtes de 3 minutes : adresse, énigme, équilibre, toucher, mémoire. Chaque réussite donne une clé.

DÉROULEMENT
1. L’équipe choisit le joueur qui affronte chaque épreuve.
2. Les autres l’encouragent et lui donnent des conseils.
3. Une clé gagnée rapporte 30 secondes dans la salle finale.
4. Le maître des énigmes offre des indices en plus.
5. Dans la salle finale, l’équipe trouve le mot de passe grâce aux indices et ouvre le coffre.

SÉCURITÉ
Dans les boîtes à toucher : pâtes cuites, coton, gelée. Jamais d’animaux vivants, et personne n’est enfermé.'),
  ('f2b05f47-a163-5d8f-a52b-d93845a937c2', 285, 'Le volcan qui déborde', 'AUTRE', 'Sciences', 5, 13, 40, 2, 24, 'PARTOUT', false, ARRAY['DECOUVERTE', 'CREATIF']::theme_fiche[], ARRAY['Expérimenter', 'Observation', 'Suivre des étapes']::text[], ARRAY['Bicarbonate de soude', 'Vinaigre', 'Liquide vaisselle', 'Colorant', 'Une petite bouteille', 'Sable ou pâte']::text[], 'PRÉPARATION
Entoure la bouteille de sable pour former la montagne. Pose le tout dans un bac.

DÉROULEMENT
1. Verse deux cuillères de bicarbonate dans la bouteille.
2. Ajoute une goutte de liquide vaisselle et du colorant.
3. Chacun dit ce qu’il pense voir.
4. Verse le vinaigre d’un coup et recule.
5. Le gaz qui se forme pousse la mousse dehors.
6. Recommencez en changeant la quantité de vinaigre.

SÉCURITÉ
Lunettes conseillées. On ne ferme jamais la bouteille et on ne boit rien.'),
  ('f2b9f41f-03af-5b91-ae0e-9af2c804a67e', 286, 'Le tournoi de dominos', 'JEU', NULL, 5, 14, 40, 4, 24, 'INTERIEUR', false, ARRAY['LOGIQUE', 'CALME']::theme_fiche[], ARRAY['Compter', 'Stratégie', 'Patience']::text[], ARRAY['Jeux de dominos', 'Tableau']::text[], 'PRÉPARATION
Tables de deux à quatre joueurs. Chacun prend sept dominos à deux joueurs, six à trois ou quatre.

DÉROULEMENT
1. Le joueur qui a le plus grand double commence.
2. On pose un domino qui a le même nombre que l’une des extrémités.
3. Si l’on ne peut pas jouer, on pioche ou on passe.
4. Le premier sans domino gagne la manche.
5. On change d’adversaires après chaque manche et on cumule les victoires.'),
  ('f388de6f-c732-5027-ae7f-a9e305ef0e31', 287, 'La course d’orientation photo', 'GRAND_JEU', NULL, 7, 16, 60, 6, 40, 'EXTERIEUR', true, ARRAY['NATURE', 'DECOUVERTE', 'SPORTIF']::theme_fiche[], ARRAY['Se repérer dans l’espace', 'Observation', 'Coopérer']::text[], ARRAY['Photos du site', 'Plan du site', 'Crayons', 'Balises']::text[], 'PRÉPARATION
Photographie douze détails du site et place une lettre à chaque endroit.

DÉROULEMENT
1. Chaque équipe reçoit quatre photos et un plan.
2. Elle trouve l’endroit, note la lettre et revient chercher la série suivante.
3. Les lettres forment un mot final.
4. Les départs sont décalés pour éviter que les équipes se suivent.
5. Le classement tient compte des lettres trouvées, puis du temps.

SÉCURITÉ
Une montre par équipe, une heure de retour fixe et une zone fermée. Équipes de trois au minimum.'),
  ('f42efbd9-85d7-58d1-a2aa-1260198e81e7', 288, 'La course des numéros', 'SPORTIF', NULL, 6, 12, 15, 12, 36, 'PARTOUT', true, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Vitesse', 'Écoute', 'Esprit d’équipe']::text[], ARRAY['Plots']::text[], 'PRÉPARATION
Trois ou quatre équipes assises en étoile autour d’un plot, comme les rayons d’une roue. Dans chaque équipe, les joueurs sont numérotés à partir du centre.

DÉROULEMENT
1. L’animateur appelle un numéro.
2. Les joueurs qui portent ce numéro se lèvent, font le tour complet de la roue et reviennent à leur place.
3. Le premier assis marque un point pour son équipe.

VARIANTE
Remplace les numéros par des personnages cités dans une histoire.

SÉCURITÉ
Tout le monde tourne dans le même sens. Les joueurs assis replient leurs jambes.'),
  ('f6ce86b8-79e0-5567-a478-dcdd8267c6b5', 289, 'Le chat perché', 'JEU', NULL, 4, 10, 15, 6, 25, 'EXTERIEUR', false, ARRAY['SPORTIF']::theme_fiche[], ARRAY['Se dépenser', 'Repérer un refuge', 'Réagir vite']::text[], ARRAY['Bancs bas ou cerceaux']::text[], 'PRÉPARATION
Repère avec les enfants ce qui compte comme perchoir : bancs bas, rondins, cerceaux posés au sol.

DÉROULEMENT
1. Le chat poursuit les autres joueurs pour les toucher.
2. Un joueur perché ne peut pas être touché.
3. On ne reste pas perché plus de 5 secondes, et pas à plus de deux sur le même perchoir.
4. Un joueur touché devient le chat.

VARIANTE
Avec les plus petits, annonce une couleur : toucher un objet de cette couleur protège du chat.

SÉCURITÉ
Interdis les murets, les arbres et tout perchoir plus haut que le genou.'),
  ('f742ef14-da81-5205-ad8c-99926c332de6', 290, 'Les bracelets brésiliens', 'MANUEL', NULL, 8, 17, 60, 2, 16, 'PARTOUT', false, ARRAY['CREATIF', 'CALME']::theme_fiche[], ARRAY['Patience', 'Motricité fine', 'Concentration']::text[], ARRAY['Fils à broder', 'Ciseaux', 'Ruban adhésif', 'Carton']::text[], 'PRÉPARATION
Coupe quatre fils de 80 cm par enfant. Noue-les ensemble et fixe le nœud sur la table.

DÉROULEMENT
1. Range les fils dans l’ordre des couleurs.
2. Prends le premier fil à gauche et fais deux nœuds autour du deuxième.
3. Fais de même sur le troisième et le quatrième fil : une première rangée diagonale apparaît.
4. Recommence avec le nouveau fil de gauche jusqu’à obtenir 14 cm.
5. Termine par un nœud et une petite tresse.

VARIANTE
Pour débuter, une roue en carton à huit fentes et sept fils donne une cordelette sans nœuds.'),
  ('f8652e68-602d-5186-a4be-894c853831ea', 291, 'Le circuit de billes géant', 'AUTRE', 'Défi de construction', 6, 15, 60, 3, 24, 'INTERIEUR', true, ARRAY['DECOUVERTE', 'COOPERATION', 'CREATIF']::theme_fiche[], ARRAY['Coopérer', 'Expérimenter', 'Anticiper']::text[], ARRAY['Tubes en carton', 'Ruban adhésif', 'Boîtes', 'Billes', 'Chronomètre']::text[], 'PRÉPARATION
Choisis un mur où le ruban adhésif ne laisse pas de trace.

DÉROULEMENT
1. Chaque équipe reçoit dix tubes.
2. La bille doit descendre le plus lentement possible jusqu’au bas.
3. On teste chaque morceau avant de coller le suivant.
4. Il faut un virage, un saut et un bruit.
5. On chronomètre trois descentes.
6. Pour finir, reliez tous les circuits.

SÉCURITÉ
Billes interdites avec les moins de 4 ans.'),
  ('f893108e-93dd-5b7c-a92f-7ab7fa6c8ecf', 292, 'Le système solaire à l’échelle', 'AUTRE', 'Sciences', 8, 15, 45, 6, 30, 'EXTERIEUR', false, ARRAY['DECOUVERTE', 'SPORTIF']::theme_fiche[], ARRAY['Découvrir l’espace', 'Mesurer', 'Se représenter les distances']::text[], ARRAY['Un ballon', 'Perles', 'Étiquettes', 'Un mètre']::text[], 'PRÉPARATION
Prends un ballon de 22 cm pour le Soleil. À cette échelle, un pas d’un mètre vaut environ 6 millions de kilomètres.

DÉROULEMENT
1. Pose le Soleil au départ.
2. Marchez jusqu’à Mercure à 9 m, Vénus à 17 m, la Terre à 24 m, Mars à 36 m.
3. Chaque équipe tient l’étiquette d’une planète. La Terre mesure à peine 2 mm.
4. Demande où serait Jupiter : à 123 m.
5. Neptune serait à plus de 700 m.
6. Que découvre-t-on sur le vide entre les planètes ?'),
  ('fa4d9d8b-ec7a-5fef-aa84-5521649e2de9', 293, 'La carte des bruits', 'AUTRE', 'Temps calme', 5, 15, 15, 1, 30, 'EXTERIEUR', false, ARRAY['NATURE', 'CALME']::theme_fiche[], ARRAY['Écoute', 'Concentration', 'Se repérer dans l’espace']::text[], ARRAY['Feuilles', 'Crayons', 'Supports rigides']::text[], 'PRÉPARATION
Chacun s’installe seul, à quelques mètres des autres, en restant visible.

DÉROULEMENT
1. Dessine une croix au milieu de la feuille : c’est toi.
2. Pendant 5 minutes, sans parler, note chaque son par un petit signe à l’endroit d’où il vient.
3. Compare ta carte avec celle d’un voisin.
4. Quels sons viennent de la nature, et lesquels viennent des humains ?
5. Choisis ton son préféré.'),
  ('fb9d0bc9-4c5d-539d-aa34-543523f3cd4e', 294, 'Le beurre qui se secoue', 'AUTRE', 'Cuisine', 4, 12, 30, 2, 20, 'INTERIEUR', false, ARRAY['DECOUVERTE', 'MUSIQUE']::theme_fiche[], ARRAY['Expérimenter', 'Découvrir un aliment', 'Patience']::text[], ARRAY['Crème liquide entière froide', 'Bocaux propres à couvercle', 'Passoire', 'Pain']::text[], 'PRÉPARATION
Verse la crème jusqu’au tiers de chaque bocal, plastique de préférence. Vérifie les allergies au lait.

DÉROULEMENT
1. Ferme bien et secoue en musique.
2. Passe le bocal au voisin toutes les 30 secondes.
3. Écoute : le bruit disparaît quand la crème est fouettée, puis revient quand le beurre se forme.
4. Un adulte égoutte le liquide.
5. Rincez le beurre à l’eau froide et ajoutez une pincée de sel.
6. Goûtez sur du pain.

SÉCURITÉ
Garde la crème au froid jusqu’au début et consomme le beurre aussitôt.'),
  ('fbb8b351-ba0d-5ff1-abbb-d32038728392', 295, 'Le jeu des accroche-prénoms', 'JEU', NULL, 5, 12, 10, 8, 25, 'PARTOUT', false, ARRAY['MUSIQUE']::theme_fiche[], ARRAY['Apprendre les prénoms', 'Rythme', 'Mémoriser']::text[], ARRAY[]::text[], 'PRÉPARATION
Le groupe est assis en cercle.

DÉROULEMENT
1. On installe un rythme simple : deux tapes sur les cuisses, deux frappes de mains.
2. Sur les tapes, le joueur dit son prénom ; sur les frappes, il dit celui d’un autre.
3. Le joueur appelé enchaîne au tour de rythme suivant.
4. Le groupe essaie de tenir le plus longtemps possible.

VARIANTE
Accélère petit à petit.'),
  ('fbbf2e53-3f4f-5223-abfa-c3a87634fb2e', 296, 'Le bal costumé en musique', 'VEILLEE', NULL, 5, 14, 60, 10, 80, 'INTERIEUR', false, ARRAY['MUSIQUE', 'EXPRESSION']::theme_fiche[], ARRAY['Danser', 'Oser', 'S’amuser ensemble']::text[], ARRAY['Enceinte', 'Costumes', 'Lumières douces']::text[], 'PRÉPARATION
Prépare la musique avec les enfants et une caisse de déguisements pour ceux qui n’en ont pas.

DÉROULEMENT
1. Ouvre le bal avec une danse que tout le monde apprend.
2. Alterne danse libre et jeux : statue musicale, danse du balai, miroir à deux.
3. Prévois un coin calme et un point d’eau.
4. Finis par une ronde lente pour faire redescendre l’énergie.

SÉCURITÉ
Volume raisonnable, pas de stroboscope.'),
  ('fcc29f48-c1a8-57b7-a958-6bcae4540e32', 297, 'La salade de la mer à la montagne', 'AUTRE', 'Cuisine', 7, 15, 60, 4, 20, 'INTERIEUR', true, ARRAY['DECOUVERTE', 'COOPERATION']::theme_fiche[], ARRAY['Découvrir les régions', 'Coopérer', 'Hygiène']::text[], ARRAY['Légumes', 'Pâtes ou riz cuits', 'Fromage', 'Herbes', 'Saladiers', 'Couteaux adaptés']::text[], 'PRÉPARATION
Chaque équipe tire une région et reçoit trois ingrédients de base. Vérifie les allergies.

DÉROULEMENT
1. L’équipe choisit deux ingrédients de plus au marché commun.
2. Elle écrit sa recette et partage les tâches.
3. Elle lave, coupe et assemble.
4. Elle prépare une assiette de présentation et une anecdote sur sa région.
5. Tout le monde goûte et donne un compliment à chaque équipe.

SÉCURITÉ
Mains lavées, couteaux adaptés à l’âge, préparation gardée au frais et mangée le jour même.'),
  ('fd5eb206-5975-5d02-adcd-3fde3e2c48ba', 298, 'Les inventeurs contre la montre', 'GRAND_JEU', NULL, 8, 15, 90, 9, 40, 'INTERIEUR', true, ARRAY['CREATIF', 'DECOUVERTE', 'LOGIQUE']::theme_fiche[], ARRAY['Imaginer', 'Coopérer', 'Présenter un projet']::text[], ARRAY['Cartons', 'Ruban adhésif', 'Ficelle', 'Objets de récupération', 'Feutres']::text[], 'PRÉPARATION
Prépare une réserve de matériel avec un prix en jetons. Chaque équipe a dix jetons.

DÉROULEMENT
1. Tire au sort un problème : dormir debout, goûter sans se salir, trouver une chaussette perdue.
2. Les équipes achètent du matériel et construisent une invention.
3. Une épreuve toutes les 15 minutes permet de gagner des jetons.
4. Chaque équipe présente son invention avec une publicité jouée.
5. Le public vote : la plus utile, la plus folle, la mieux présentée.'),
  ('fe8c7a93-8314-53c0-a36a-862967c83017', 299, 'L’herbier de la semaine', 'MANUEL', NULL, 7, 15, 45, 2, 20, 'PARTOUT', false, ARRAY['NATURE', 'DECOUVERTE', 'CALME']::theme_fiche[], ARRAY['Observation', 'Classer', 'Découvrir la nature']::text[], ARRAY['Papier journal', 'Livres lourds', 'Cahiers', 'Ruban adhésif', 'Guide des plantes']::text[], 'PRÉPARATION
Vérifie que la cueillette est autorisée. Une feuille par plante suffit.

DÉROULEMENT
1. Récolte cinq feuilles différentes.
2. Glisse-les entre des feuilles de journal, sous des livres, pendant une semaine.
3. Change le papier après deux jours.
4. Colle chaque feuille dans le cahier.
5. Écris le nom, la date, le lieu et une observation.
6. Range-les par forme ou par famille.

SÉCURITÉ
Apprends d’abord à reconnaître les plantes irritantes de la région.'),
  ('ff88bab5-7645-523b-ab76-dda16c52f20f', 300, 'Le jeu du menteur', 'VEILLEE', NULL, 9, 17, 45, 8, 40, 'PARTOUT', true, ARRAY['EXPRESSION', 'LOGIQUE']::theme_fiche[], ARRAY['Bluff', 'Argumenter', 'Culture générale']::text[], ARRAY['Mots rares', 'Dictionnaire', 'Cartes']::text[], 'PRÉPARATION
Choisis dix mots rares dans un dictionnaire et note leur vraie définition.

DÉROULEMENT
1. Trois joueurs passent devant : l’un reçoit la vraie définition, les deux autres en inventent une.
2. Chacun présente la sienne avec assurance.
3. Les équipes votent pour celle qu’elles croient vraie.
4. Un vote juste vaut un point, et un menteur gagne un point par équipe trompée.
5. On change de joueurs à chaque mot.'),
  ('ffbc0176-b36a-5a5c-a021-7c85ef3f82f6', 301, 'La sieste des lions', 'JEU', NULL, 3, 8, 10, 4, 30, 'PARTOUT', false, ARRAY['CALME']::theme_fiche[], ARRAY['S’apaiser', 'Maîtriser son corps', 'Silence']::text[], ARRAY[]::text[], 'PRÉPARATION
Les enfants s’allongent sur le sol.

DÉROULEMENT
1. Les lions dorment dans la savane sans bouger.
2. Un explorateur marche entre eux et les observe.
3. Il peut chuchoter des choses drôles, sans toucher.
4. Un lion qui bouge se lève sans bruit et devient explorateur.
5. Pour finir, tous les lions s’étirent, bâillent et se réveillent lentement.')
) AS b (id, rang, titre, type, type_personnalise, age_min, age_max, duree, nb_min, nb_max, lieu,
        en_equipes, themes, objectifs, materiel, deroulement)
JOIN utilisateur u ON u.pseudo = 'Ramdam.officiel'
-- Une activité du même nom déjà publiée par quelqu'un n'est pas ajoutée une seconde fois.
WHERE NOT EXISTS (SELECT 1 FROM fiche f WHERE lower(f.titre) = lower(b.titre))
ON CONFLICT (id) DO NOTHING;

ALTER TABLE fiche ENABLE TRIGGER fiche_xp;

SELECT count(*) || ' fiches publiées par Ramdam.officiel' AS resultat
FROM fiche f JOIN utilisateur u ON u.id = f.auteur_id
WHERE u.pseudo = 'Ramdam.officiel' AND f.statut = 'PUBLIEE';
COMMIT;
