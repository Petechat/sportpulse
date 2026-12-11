# SportPulse Hub

Application web multisport modulaire, installable en PWA et prête pour **GitHub Pages** (100 % statique, sans étape de compilation).

## Déploiement sur GitHub Pages

1. Décompressez cette archive dans un dépôt GitHub.
2. Poussez les fichiers sur votre branche principale (`main`).
3. Dans **Settings → Pages** de votre dépôt GitHub, sélectionnez **Deploy from a branch** (`main` / `/ (root)`).
4. Ouvrez l'URL GitHub Pages générée.

## Architecture du projet

- `index.html` : Structure principale et navigation responsive (tablette/desktop/mobile).
- `manifest.json` & `sw.js` : Configuration PWA et mise en cache hors-ligne de l'interface.
- `js/core/` : Configuration des sports/ligues, état global, utilitaires et cache persistant **IndexedDB**.
- `js/providers/` : Connecteurs de données sportives (fonctionnement immédiat sans clé + connecteurs optionnels configurables dans **Paramètres**).
- `js/views/` : Vues modulaires (Hub, Matchs & Direct, Compétitions, Sports Mécaniques, Sports d'Hiver, Calendrier, Actus FR, Paramètres).

## Configuration optionnelle

Rendez-vous dans l'onglet **Paramètres** de l'application pour activer ou désactiver des disciplines, gérer le cache local ou renseigner des clés gratuites optionnelles (ex. pour débloquer le National 1, la Pro D2, la StarLigue ou des statistiques détaillées).
