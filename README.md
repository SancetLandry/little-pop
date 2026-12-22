# PopIt! — v0.8.9

Petit jeu de bulles pixel art, en français. HTML, CSS et JavaScript sans dépendances, sans installation, sans serveur applicatif.

## V0.8.9 — Onglet Stats

- Accès direct aux statistiques depuis la barre supérieure, sans passer par les options. Icône compacte sur les petits écrans. Aucune modification du gameplay ou de la sauvegarde.

## V0.8.8 — Progression plus durable

- XP et gains par bulle inchangés. Bande : niveau 2 (100 XP), 1 point ; Rectangle : niveau 5 (700 XP), 2 points ; Carré : niveau 10 (2 700 XP), 3 points ; Grande bande : niveau 18 (8 500 XP), 5 points. Fortune : niveaux 3, 7, 12, coût 1, 2 et 3 points. Arbre complet : 17 points, niveau 18 minimum en partant de zéro.
- Les talents acquis avant cette version gardent leurs droits et leur coût d'origine, y compris après redistribution. Les achats cosmétiques précédents et l'argent sont conservés.
- Premiers cosmétiques accessibles (150–250 pièces), prix nettement plus progressifs pour les suivants (jusqu'à 7 500 pièces). Fragments : 5, 10 puis 20 à 0,35 % de chance par bulle normale, soit environ 10 000 bulles normales pour tous les skins exclusifs en moyenne (variable).
- Paliers procéduraux : 0–15 planches, 25–50 bulles ; 16–39 : 40–90 ; 40–84 : 60–140 ; 85–159 : 90–220 ; 160–299 : 130–450 ; 300+ : 200–1 000. Surprises et petites respirations conservées. La planche en cours ne change pas.
- Inclut les nouveautés V0.8.7 (fragments et statistiques). Aucun ralentissement artificiel, minuteur ou cooldown.

## V0.8.7 — Fragments et statistiques

- Chaque bulle normale éclatée, y compris via un pouvoir, a 0,35 % de chance de donner un fragment. Aucun changement de gains ni de types de bulles. Aurore boréale (4 fragments), Bonbon néon (7), Crépuscule (10) se débloquent successivement et gratuitement, puis les drops s'arrêtent. Consultation et équipement dans Boutique → Fragments ; les skins acquis rejoignent aussi le pool des mosaïques.
- Options → Statistiques : bulles éclatées, planches terminées, pièces gagnées, or, diamant, explosives, fragments, skins, clics réussis, meilleur combo, plus grande planche terminée et planches spéciales terminées.
- Les pops connus sont repris de l'XP enregistrée et les planches du numéro de planche. Les autres compteurs commencent à cette version, faute d'historique. Une chaîne ou une planche terminée n'est comptée qu'une fois, même après rechargement.
- Sauvegarde V3 : nouveaux champs `fragments` et `stats`. Attention : un retour à une ancienne version puis une sauvegarde dans celle-ci peut supprimer ces nouvelles données et skins, inconnus des anciennes versions. Exporter sa sauvegarde locale avant un retour en arrière si nécessaire.

## V0.8.6 — Mosaïques et petites surprises

- Mosaïque : 10 % des nouvelles planches (remplace le précédent arc-en-ciel à 5 %). Rayures, diagonales, anneaux et spirales avec 3 à 5 couleurs choisies parmi les six palettes classiques et les skins achetés. Si un skin payant est acquis, au moins un est inclus dans la sélection. Les autres planches gardent leur apparence habituelle. Les couleurs du motif sont sauvegardées et ne changent pas en cours de planche.
- Après un pop, les voisines intactes réagissent brièvement (190 ms). Purement visuel, sans gain, sans effet domino, maximum 32 animations de réaction en même temps. Respecte l'option Bulles vivantes et la réduction des mouvements.
- Quatre surprises exclusives supplémentaires : trésor de diamant (0,05 %, 16 bulles à 50 pièces), microbulles (0,10 %, 300 bulles, zoom initial 100 %), XXL (0,05 %, 9 très grandes bulles, zoom initial 100 %), champignon pixel (0,10 %, forme originale et trois couleurs).
- Sauvegarde V3 conservée. Le champ facultatif `pattern` fige les couleurs ; un retour à V0.8.5 peut faire perdre le motif, et une planche XXL peut redevenir le mini carré classique. Les pièces, XP et achats déjà enregistrés restent disponibles.

## V0.8.5 — Optimisation du moteur

- Index des coordonnées par planche (accès direct aux cases et aux neuf voisines d'une bulle explosive). Les motifs et l'ordre exact des réactions sont inchangés.
- Géométrie, sprites, palettes et liste des bulles visibles mis en cache. Dessin direct des bulles immobiles, sans modification de leur apparence ; transformations réservées aux animations.
- Survol mis en cache par case et révision de la planche ; réutilisation de la prévision au clic. Mises à jour de HUD limitées aux changements, et synthèse sonore légèrement allégée.
- Sauvegarde synchrone conservée pour éviter de perdre des pièces après un rechargement. Aucun changement de format, de taille de planche, d'effets ou de gameplay.
- Tests : `node tests/logic.cjs`. Benchmark comparatif : `node tests/performance.cjs ../popit-v084` (si l'ancienne version est disponible). Mesure du CPU JavaScript et du nombre d'appels Canvas simulés ; ce n'est pas une mesure de FPS réels.

## V0.8.4 — Ciblage souple

- Avec un pouvoir équipé, le clic vise la case de grille la plus proche du pointeur, y compris les espaces entre bulles, les trous du masque, les cases déjà éclatées et les bords si le motif atteint une bulle intacte.
- Le motif reste fixe autour de cette case ; l'aperçu et le clic partagent le même calcul. Aucun gain ni effet si aucune bulle ne se trouve dans le motif.
- Sans pouvoir, le clic sur une bulle intacte reste nécessaire. Le maintien gauche ne déclenche aucun pop supplémentaire.

## V0.8.3 — Formes pleines

- Bande 3 × 1, Rectangle 3 × 2 (rangée cliquée et rangée du dessous), Carré 3 × 3, Grande bande 5 × 3. Aucun trou dans les motifs, aucun remplacement des cases absentes.
- Grande bande nécessite le Carré et le niveau 8 pour un nouvel achat. Les anciens pouvoirs sont convertis sans perte de points, et un ancien Balayage déjà acquis reste acquis.
- Prévisualisation, cascade, sauvegardes et autres talents inchangés.

## V0.8.2 — Pouvoirs permanents et motifs fixes

- Le pouvoir équipé s'applique à chaque clic, sans charge ni délai. Déséquiper revient au pop individuel.
- Onde : 3 cases horizontales ; Croix : centre et quatre voisines immédiates ; Nova : carré de 3 × 3 ; Balayage : 7 cases horizontales centrées. Une case absente ou éclatée ne déclenche aucun remplacement.
- Au survol, les cibles réelles sont dorées ; le dessin en pointillés matérialise les cases manquantes. Les réactions naturelles des bulles explosives restent bleues et séparées du motif.
- Écho et Recharge sont supprimés et leurs points sont rendus automatiquement. XP, autres talents, argent et planches conservés.

## V0.8.1 — Ciblage et aperçu des pouvoirs

- Lorsque le pouvoir est chargé, survoler une bulle montre les cibles réelles : cercles dorés pour les cibles directes, bleus pour les réactions explosives. Le nombre de cibles apparaît avec la recharge. Aucun pop ne se produit au survol.
- Les pouvoirs ignorent les emplacements vides ou éclatés dans leurs directions : Croix jusqu'à 3 cases par axe, Nova jusqu'à 2 cases par direction, Balayage jusqu'à 5 cases par côté (maximum 3 cibles de chaque côté), Onde jusqu'à 2 cases autour. Les limites 3/5/7/9 restent identiques, hors Écho et explosions naturelles. Si la zone est vide, la charge est gardée.
- La fenêtre de talents sélectionne le pouvoir équipé à l'ouverture. Aucune modification du stockage ou de l'XP.

## V0.8 — Pouvoirs rechargeables

- Les talents de glissement et double pop sont remplacés par des pouvoirs équipables : Onde (3 bulles), Croix (5), Nova (9), Balayage (7 en ligne). Les limites incluent la bulle ciblée, selon la disposition et les bulles restantes ; les explosions naturelles peuvent ajouter d'autres pops.
- Un seul pouvoir équipé. Chaque clic valide recharge de 1, même lorsqu'il déclenche une explosion naturelle ; les bulles automatiques ne rechargent pas le pouvoir. À 25 clics, le prochain pop visant une zone contenant au moins une voisine déclenche la cascade ; la charge est conservée si aucune voisine n'est disponible et entre les planches. Pas de cooldown temporel. Écho ajoute jusqu'à 2 cibles proches ; Recharge ramène le seuil à 20.
- Effets en cascade (22 ms par bulle, plafonnés à 220 ms), gains et XP attribués une seule fois, son échelonné. La préférence de réduction des mouvements reste respectée. Les talents Fortune restent disponibles et la redistribution est gratuite.
- Nouveau stockage indépendant `popit.talents.v2` ; première migration depuis V1 : l'XP est conservée, tous les points sont rendus. Les anciens talents restent dans la sauvegarde V1 pour permettre un retour à V0.7 ; l'XP est synchronisée dans les deux sens. Aucun changement de la sauvegarde de planche, des cosmétiques ni de l'argent.

## V0.7 — Génération procédurale

- Environ 80 % des nouvelles planches sont générées (90 % après 50 planches terminées) : galets, losanges, fleurs, anneaux, vagues, archipels, spirales et papillons. Les 20 formes classiques restent présentes dans un cycle, mais les grandes formes ne peuvent apparaître avant le palier correspondant. Les surprises V0.6 sont conservées.
- Taille cible selon le nombre de planches terminées : 0–10 : 25–50 ; 11–25 : 40–100 ; 26–50 : 70–150 ; 51–100 : 100–250 ; 101–200 : 150–500 ; 201+ : 200–1000 bulles. À partir de 20 planches, environ 12 % des générations sont de petites respirations (20–40 bulles).
- Zoom adaptatif jusqu'à 1200 % lorsque nécessaire, cadrage initial plus lisible sur une grande nouvelle forme ; clic droit pour se déplacer, retour à 100 % avec le bouton existant. Pas de scrollbar.
- Le masque exact est sauvegardé dans le champ facultatif `generated` de la V3 : forme, bulles poppées et spéciales sont reprises. Les pièces, talents et cosmétiques précédents restent. En revenant à une version antérieure, une planche procédurale en cours peut être remplacée par une planche classique d'une taille proche ; les gains déjà enregistrés restent.
- Aucun éditeur de planches personnalisées, aucune modification du design ou des talents.

## V0.6 — Surprises, sons et transitions

- Le style pixel art, les contrôles, les talents et la boutique sont inchangés.
- Sur chaque nouvelle planche, un seul événement peut être tiré : arc-en-ciel 5 %, trésor doré 0,1 %, bulles géantes 2 %, cristallerie 0,5 %, feu d’artifice 1 %, forme secrète 1 %. Aucun événement n'est annoncé avant son apparition. L'arc-en-ciel remplace provisoirement le skin normal. Le trésor doré contient exclusivement des bulles dorées ; la cristallerie contient au moins 6 % de diamants et le feu d'artifice au moins 14 % d'explosives si la place le permet. Deux événements utilisent une forme spéciale sans consommer la planche ordinaire suivante.
- 6 packs sonores retravaillés, 4 variantes par pack, sons distincts pour les trois bulles spéciales, son de transition. Les sons restent des synthèses originales de bruit filtré et de résonances courtes (pas d'enregistrements réels).
- À la fin d'une planche : onde, disparition progressive des emplacements et particules, puis nouvelle planche. 440 ms + 110 ms d'apparition. En réduction des mouvements : 180 ms sans onde.
- Sauvegarde V3 conservée. Le champ facultatif `event` garde la surprise courante après rechargement. Un retour à V0.5.2 conserve argent et talents mais peut faire redevenir la planche secrète ou géante une planche normale (nombre de bulles identique).

## V0.5.2 — Pop glissé par série

- Le talent permet 3/4/5 pops manuels maximum par clic maintenu (clic initial compris), sans délai entre les bulles. Après une série, recharge de 1 seconde : les clics individuels fonctionnent toujours. Relâcher tôt après avoir glissé lance aussi la recharge. Les réactions en chaîne et doubles pops restent des bonus. Aucun changement de sauvegarde.

## V0.5.1 — Correctif du pop glissé

- Le premier pop du glissement est immédiat après le clic initial. Le passage rapide entre deux bulles est détecté, et une courte file de bulles traversées est traitée au rythme du talent (3/4/5 pops par seconde), uniquement pendant le maintien du clic gauche. La file est annulée au relâchement. Aucun boost ni changement de sauvegarde.

## V0.5 — Arbre de talents

- 1 XP par bulle réellement éclatée, y compris les explosions et les doubles pops. Niveau 2 à 100 XP, niveau 3 à 250 XP, niveau 4 à 450 XP cumulés. Un point par niveau.
- 9 talents en 3 branches : Dextérité (pop glissé au clic gauche maintenu, 3/4/5 pops par maintien avec recharge de 1 s), Impact (5/10/15 % de chance de faire éclater une voisine normale supplémentaire, sans récursion), Fortune (or 1,1 %, diamant 0,17 %, puis 5 % de pièces supplémentaires sur les bulles normales).
- Les talents débloqués peuvent être désactivés et réactivés, et les points redistribués gratuitement. Les raretés modifiées prennent effet à la prochaine planche. Le pop glissé n'affecte pas les commandes tactiles.
- Nouvelle clé locale `popit.talents.v1` : XP et talents commencent à zéro, indépendamment de la sauvegarde V3 existante. Les pièces, cosmétiques et planches précédentes restent. Un retour à V0.4 conserve les données de talents mais n'y donne pas d'XP.

### Mise à jour et retour arrière

Décompressez l'archive V0.8.9. Dans GitHub, importez le contenu racine et le dossier `js` entier dans **un seul commit** nommé `v0.8.9 - onglet stats`. GitHub Pages redéploie ensuite. Vous pouvez d'abord tester localement sans toucher au dépôt.

Pour revenir en arrière avec GitHub Desktop, clonez le dépôt si nécessaire, sélectionnez **History**, clic droit sur le commit V0.5.0, **Revert Changes in Commit**, puis **Push origin**. Cela crée un nouveau commit d'annulation qui conserve l'historique. Alternative : réimportez les fichiers V0.4.0 en un seul commit, les nouveaux scripts ne seront plus chargés. Ne réinitialisez pas le stockage du navigateur.

## V0.4 — Sons, bulles spéciales, grandes planches

- Trois bulles spéciales exclusivement : dorée (1 % par bulle, +10 pièces), explosive (0,6 %, éclate ses voisines directes et diagonales, réaction en chaîne), diamant (0,15 %, +50 pièces). Une bulle ne peut avoir qu'un type spécial. Une explosive donne 1 pièce et chaque voisine éclatée donne sa propre récompense, une seule fois.
- 6 packs sonores : Pop classique gratuit, Bulle de savon (150 pièces), Papier bulle (300), Silicone (450), Gelée (650), Bouchon (900). 4 variations par son. Sons originaux générés via Web Audio, sans fichier externe ni abonnement. Le volume et l'interrupteur audio sont dans la roue crantée. L'audio démarre au premier geste du joueur ; aucun son automatique au chargement.
- 20 formes et dimensions de planche, de 16 à 300 bulles, en cycle mélangé. Les 8 anciens indices restent inchangés. Les nouvelles formes entrent dans le cycle après migration : mini carré, donut, spirale, étoile, damier, vague, rosace, grand cœur, grandes grilles et grand diamant.
- Sauvegarde V3 compatible V1/V2 : clé inchangée, pièces, objets, planche et bulles intactes conservés. Les nouveaux types de bulles rares et paramètres audio sont sauvegardés.

Pour mettre à jour le site existant, glissez les fichiers racine de l'archive V0.4.0 et **le dossier js entier** (y compris `js/audio.js`) dans GitHub en un seul commit, attendez le déploiement puis actualisez avec Ctrl+F5. Ne supprimez pas les données du navigateur.

## Nouveau design de la V0.3.1

Le jeu change de nom : **PopIt!**. L'interface adopte un espace de jeu sans cadre, un fond crème aux accents de couleurs organiques, un logo et des boutons arrondis. La roue crantée ouvre les options (screen shake, bulles vivantes et mode Zen), et la boutique reprend le même style. Les sprites, formes, palettes, effets, prix et sauvegardes de la V0.3 restent inchangés.

Le nom du dépôt GitHub et la clé de sauvegarde `little-pop.v1` restent identiques. Il n'est pas nécessaire de changer l'URL publique. Pour mettre à jour le site existant, glissez les fichiers de la V0.3.1 à la racine du dépôt avec le dossier `js` entier, puis validez un commit. Ne supprimez pas les données du navigateur.

## Nouveautés de la V0.3 — boutique

- Boutique de six skins (classique gratuit, fraise, citron, menthe, galaxie, lave) et six effets (onde classique, étincelles, cœurs, confettis, onde cosmique, éclair).
- Prévisualisations gratuites en cliquant sur les vignettes. Achat en pièces virtuelles et équipement immédiat. Les objets achetés restent possédés. Un skin non classique remplace la couleur aléatoire des planches.
- Bulle dorée : 1 % de chance par bulle lors de la génération d'une planche, 10 pièces au lieu d'une, aucun délai ni disparition automatique. Les bulles dorées et leur état sont sauvegardés.
- Mode Zen : masque le compteur, les détails de planche, les textes +1/+10 et la boutique. Les gains sont conservés. Bouton Quitter Zen ou Échap.
- Sauvegarde V2 compatible avec l'ancienne sauvegarde V1 : même clé `little-pop.v1`, migration automatique de l'argent et de la progression. Les nouveaux achats, équipements, bulles dorées et le mode Zen sont enregistrés.

### Mise à jour du site existant

Décompressez l'archive V0.3.1. Dans votre dépôt GitHub existant, ouvrez Add file > Upload files.
Glissez les fichiers racine et, surtout, **le dossier js entier** (pas les cinq ou sept fichiers à plat).
Le dossier du dépôt doit contenir `index.html`, `style.css`, `js/catalog.js` et `js/shop.js` parmi les autres scripts.
Validez les remplacements en un seul commit, attendez le succès du déploiement dans Actions puis actualisez le jeu (Ctrl+F5).
Ne supprimez pas les données du site : la migration conservera les gains.

## Jouer localement

Décompressez l'archive, ouvrez le dossier et double-cliquez sur `index.html`.
Pour garantir un comportement stable de la sauvegarde, préférez un serveur local : ouvrez un terminal dans le dossier contenant `index.html` et lancez :

```bash
python -m http.server 8000
```

Ouvrez ensuite http://localhost:8000. Si Python n'est pas installé, utilisez par exemple une extension de serveur local de Visual Studio Code. Aucun build ou npm install nécessaire.

## Contrôles

- Clic gauche : pop instantané, +1 pièce virtuelle (+10 pour une bulle dorée).
- Clic droit maintenu : mouvement libre, sans barres de défilement.
- Molette : zoom centré sur le curseur.
- Boutons − / + : zoom ; pourcentage : recentrer et revenir à 100 %.
- Tactile : tap pour pop, glissement pour déplacement, boutons pour zoomer.
- Clavier : Tab jusqu'au canvas, flèches pour passer entre les bulles intactes, Entrée/Espace pour pop.
- Roue crantée : micro screen shake, bulles vivantes et mode Zen.

Chaque planche terminée donne automatiquement la suivante. Les formes procédurales alternent avec les vingt formes classiques tirées dans un cycle et des événements rares, avec six palettes aléatoires (pas deux fois la même couleur de suite). La caméra se recentre et conserve le zoom.

La progression (pièces, planche, bulles éclatées, ordre du cycle, paramètres et zoom) est sauvegardée dans le stockage local du navigateur. Les données ne sont pas synchronisées entre appareils et le changement d'adresse du site crée un nouveau stockage. Effacer les données du site efface la progression. Pour les fichiers ouverts directement, la persistance dépend du navigateur.

## Publier sur GitHub Pages (uniquement quand vous le souhaitez)

1. Créez un compte GitHub si vous n'en avez pas, puis un dépôt public nommé `little-pop`.
2. Décompressez le ZIP. Dans le dépôt, choisissez **Add file > Upload files**. Importez le contenu du dossier décompressé, en conservant le sous-dossier `js`, et non un dossier parent contenant tous les fichiers. Le fichier `index.html` doit être à la racine.
3. Validez avec **Commit changes** sur la branche `main`.
4. Dans **Settings > Pages**, sélectionnez **Deploy from a branch** puis `main` et `/(root)`.
5. Cliquez sur **Save**. Une fois le déploiement terminé, GitHub indiquera l'adresse du site, généralement `https://VOTRE-PSEUDO.github.io/little-pop/`.

Documentation officielle : https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

Attention : un dépôt public et une publication rendent le code et le jeu accessibles publiquement. Cette version n'a pas été publiée automatiquement.

## Faire évoluer le jeu

- `index.html` : structure, commandes et textes.
- `style.css` : apparence et adaptation à la taille de l'écran.
- `js/procedural.js` : générateur de masques, tailles progressives et validation.
- `js/surprises.js` : événements rares exclusifs, formes spéciales et raretés enrichies.
- `js/catalog.js` : prix, skins, effets, sons, rareté et économie.
- `js/audio.js` : synthèse et lecture audio avec variations.
- `js/shop.js` : boutique, prévisualisations, achat et équipement.
- `js/boards.js` : vingt formes et dimensions, six palettes et cycle mélangé.
- `js/sprites.js` : sprites de bulles, cache pixel art.
- `js/effects.js` : onde, particules, +1, shake et animations d'attente.
- `js/save.js` : sauvegarde versionnée et validation.
- `js/talents.js` : progression, talents, bonus et sauvegarde indépendante.
- `js/talent-ui.js` : arbre de talents et interface.
- `js/game.js` : logique de jeu, caméra, contrôles et rendu Canvas.
- `favicon.svg` : icône.
- `.nojekyll` : fichiers statiques pour GitHub Pages.

Pour une mise à jour : modifiez les fichiers localement, testez, puis importez les fichiers modifiés dans votre dépôt et validez un nouveau commit sur `main`. GitHub Pages redéploie automatiquement. Conservez la clé de sauvegarde et prévoyez une migration si vous changez son format.

## Choix de cette version

Le style et les mécaniques sont issus du dernier prototype, avec une interface remplissant la fenêtre. La taille des bulles est adaptée à la zone disponible. Les effets respectent la préférence de réduction des mouvements au démarrage (shake et animations d'attente désactivés). Le jeu contient une boutique cosmétique en pièces virtuelles et des sons originaux, mais ni publicité, ni compte, ni chronomètre.

## Tests de développement (facultatifs)

Dans le dossier du jeu : `node tests/logic.cjs` exécute la logique complète avec un Canvas simulé. Pour un test réel du rendu et des interactions, `tests/smoke.cjs` utilise Playwright (à installer séparément), Chromium et le serveur local sur le port 8765. Les tests ne sont pas nécessaires pour jouer ni publier.
