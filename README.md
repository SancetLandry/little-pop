# Little Pop! — v0.2.0

Petit jeu de bulles pixel art, en français. HTML, CSS et JavaScript sans dépendances, sans installation, sans serveur applicatif.

## Jouer localement

Décompressez l'archive, ouvrez le dossier et double-cliquez sur `index.html`.
Pour garantir un comportement stable de la sauvegarde, préférez un serveur local : ouvrez un terminal dans le dossier contenant `index.html` et lancez :

```bash
python -m http.server 8000
```

Ouvrez ensuite http://localhost:8000. Si Python n'est pas installé, utilisez par exemple une extension de serveur local de Visual Studio Code. Aucun build ou npm install nécessaire.

## Contrôles

- Clic gauche : pop instantané, +1 pièce virtuelle.
- Clic droit maintenu : mouvement libre, sans barres de défilement.
- Molette : zoom centré sur le curseur.
- Boutons − / + : zoom ; pourcentage : recentrer et revenir à 100 %.
- Tactile : tap pour pop, glissement pour déplacement, boutons pour zoomer.
- Clavier : Tab jusqu'au canvas, flèches pour passer entre les bulles intactes, Entrée/Espace pour pop.
- Options : micro screen shake et bulles vivantes.

Chaque planche terminée donne automatiquement la suivante. Les huit formes sont tirées dans un ordre aléatoire sans répétition avant la fin d'un cycle, avec six palettes aléatoires (pas deux fois la même couleur de suite). La caméra se recentre et conserve le zoom.

La progression (pièces, planche, bulles éclatées, ordre du cycle, paramètres et zoom) est sauvegardée dans le stockage local du navigateur. Les données ne sont pas synchronisées entre appareils et le changement d'adresse du site crée un nouveau stockage. Effacer les données du site efface la progression. Pour les fichiers ouverts directement, la persistance dépend du navigateur.

## Publier sur GitHub Pages (uniquement quand vous le souhaitez)

1. Créez un compte GitHub si vous n'en avez pas, puis un dépôt public nommé `little-pop`.
2. Décompressez le ZIP. Dans le dépôt, choisissez **Add file > Upload files**. Importez le contenu du dossier décompressé, en conservant le sous-dossier `js`, et non un dossier parent contenant tous les fichiers. Le fichier `index.html` doit être à la racine.
3. Validez avec **Commit changes** sur la branche `main`.
4. Dans **Settings > Pages**, sélectionnez **Deploy from a branch** puis `main` et `/(root)`.
5. Cliquez sur **Save**. Une fois le déploiement terminé, GitHub indiquera l'adresse du site, généralement `https://VOTRE-PSEUDO.github.io/little-pop/`.

Documentation officielle : https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

Attention : un dépôt public et une publication rendent le code et le jeu accessibles publiquement. Ce projet n'a pas été publié.

## Faire évoluer le jeu

- `index.html` : structure, commandes et textes.
- `style.css` : apparence et adaptation à la taille de l'écran.
- `js/boards.js` : huit formes, six palettes et cycle mélangé.
- `js/sprites.js` : sprites de bulles, cache pixel art.
- `js/effects.js` : onde, particules, +1, shake et animations d'attente.
- `js/save.js` : sauvegarde versionnée et validation.
- `js/game.js` : logique de jeu, caméra, contrôles et rendu Canvas.
- `favicon.svg` : icône.
- `.nojekyll` : fichiers statiques pour GitHub Pages.

Pour une mise à jour : modifiez les fichiers localement, testez, puis importez les fichiers modifiés dans votre dépôt et validez un nouveau commit sur `main`. GitHub Pages redéploie automatiquement. Conservez la clé de sauvegarde et prévoyez une migration si vous changez son format.

## Choix de cette version

Le style et les mécaniques sont issus du dernier prototype, avec une interface remplissant la fenêtre. La taille des bulles est adaptée à la zone disponible. Les effets respectent la préférence de réduction des mouvements au démarrage (shake et animations d'attente désactivés). Le jeu ne contient ni boutique, ni publicité, ni compte, ni chronomètre. Les sons ne sont pas encore intégrés.

## Tests de développement (facultatifs)

Dans le dossier du jeu : `node tests/logic.cjs` exécute la logique complète avec un Canvas simulé. Pour un test réel du rendu et des interactions, `tests/smoke.cjs` utilise Playwright (à installer séparément), Chromium et le serveur local sur le port 8765. Les tests ne sont pas nécessaires pour jouer ni publier.
