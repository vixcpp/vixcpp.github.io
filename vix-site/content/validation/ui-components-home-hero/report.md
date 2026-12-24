# Revue du sidebar, des blocs de code, du terminal et du hero

24 décembre 2026. Base : `origin/main` à `bb9e9f9` (PR #19 et #20 incluses). Branche : `ui/docs-components-home-hero`.

## Périmètre et constats

Le sidebar utilisait un séparateur sur chaque groupe et un libellé de recherche trop long pour son champ. Les en-têtes des blocs source étaient orange sur toute leur largeur. Le hero répétait « Vix.cpp » sous le header et introduisait `Result` et `ErrorIdentity` avant le premier programme. Les captures ci-dessous documentent ces états.

Le contrôle interactif a aussi montré qu'un groupe du sidebar fermé volontairement pouvait se rouvrir aussitôt pendant le suivi du chapitre actif. Le marqueur de fermeture manuelle empêche cette boucle. Une navigation explicite vers une ancre révèle de nouveau le groupe concerné.

Les changements portent sur les composants partagés, leur CSS et les textes et l'exemple du hero. L'arborescence, les ancres, les routes et les références API restent les mêmes. Le terminal conserve ses deux actions de copie distinctes. La coloration des diagnostics ne s'applique qu'aux lignes portant explicitement `error[...]`, `warning[...]` ou `note:` (y compris `= note:`) ; les autres sorties ne reçoivent pas de gravité inventée.

## Captures comparatives

Captures Chromium headless, viewports simulés. Chaque paire utilise la même route, la même largeur et le même thème. Les panneaux de consentement visibles sur certaines captures étaient déjà présents dans la référence.

| Composant | Avant | Après |
|---|---|---|
| Hero, anglais, ordinateur, sombre | [PNG](screenshots/before-hero-en-desktop-dark.png) | [PNG](screenshots/after-hero-en-desktop-dark.png) |
| Hero, anglais, mobile, clair | [PNG](screenshots/before-hero-en-mobile-light.png) | [PNG](screenshots/after-hero-en-mobile-light.png) |
| Hero, français, ordinateur, clair | [PNG](screenshots/before-hero-fr-desktop-light.png) | [PNG](screenshots/after-hero-fr-desktop-light.png) |
| Hero, français, mobile, sombre | [PNG](screenshots/before-hero-fr-mobile-dark.png) | [PNG](screenshots/after-hero-fr-mobile-dark.png) |
| Sidebar, ordinateur, sombre | [PNG](screenshots/before-sidebar-en-desktop-dark.png) | [PNG](screenshots/after-sidebar-en-desktop-dark.png) |
| Sidebar ouvert, mobile, français, clair | [PNG](screenshots/before-sidebar-mobile-fr-light.png) | [PNG](screenshots/after-sidebar-mobile-fr-light.png) |
| Barre de défilement du sidebar | [PNG](screenshots/before-scrollbar-desktop-en-dark.png) | [PNG](screenshots/after-scrollbar-desktop-en-dark.png) |
| Bloc de code, ordinateur, clair | [PNG](screenshots/before-code-en-desktop-light.png) | [PNG](screenshots/after-code-en-desktop-light.png) |
| Terminal, mobile, français, sombre | [PNG](screenshots/before-terminal-fr-mobile-dark.png) | [PNG](screenshots/after-terminal-fr-mobile-dark.png) |
| Diagnostic Vix, ordinateur, sombre | [PNG](screenshots/before-diagnostic-desktop-en-dark.png) | [PNG](screenshots/after-diagnostic-desktop-en-dark.png) |

Contrôle supplémentaire dans Firefox headless : [hero mobile](screenshots/firefox-hero-en-mobile-dark.png), [Results sur ordinateur](screenshots/firefox-results-en-desktop-dark.png).

## Exemple exécutable du hero

La source [main.cpp](main.cpp) est comparée automatiquement au texte rendu. Exécution locale avec `vix 3.0.2`, Linux x86-64 :

```console
$ vix main.cpp
Compiling main...
Compiling main 1.01s
Total: 10
exit_code=0
```

Après mise en cache, la même commande a affiché `Total: 10` et retourné 0 sans progression. Le hero affiche cette transcription courte et précise que la première exécution peut aussi montrer la progression. `1.01s` est une observation locale, pas une promesse de performance.

## Mesures locales

Mesures sur deux builds statiques du même `origin/main`, avant et après changements, avec Node.js 22.22.3. Une seule exécution de build et une seule navigation locale par page ; les temps de chargement ne sont pas des benchmarks.

| Mesure | Avant | Après |
|---|---:|---:|
| Documents HTML générés | 1 244 | 1 244 |
| Build complet | 9,39 s | 8,76 s |
| Accueil HTML | 20 708 o | 20 294 o |
| Accueil HTML gzip | 5 679 o | 5 618 o |
| CSS | 51 161 o | 53 822 o |
| CSS gzip | 10 019 o | 10 631 o |
| Results HTML | 177 555 o | 177 581 o |
| Nœuds DOM, accueil | 328 | 314 |
| Nœuds DOM, Results | 3 055 | 3 055 |
| Requêtes de ressources, accueil et Results | 3 chacune | 3 chacune |
| Chargement local, accueil | 59 ms | 58 ms |
| Chargement local, Results | 76 ms | 69 ms |
| Largeur du sidebar sur 1 440 px | 272 px | 286 px |
| Hauteur de l'en-tête d'un bloc documentaire | 34 px | 39 px |
| Hauteur du hero, 1 440 px, anglais | 775 px | 682 px |
| Hauteur du hero, 390 px, anglais | 1 297 px | 1 108 px |
| Hauteur du hero, 390 px, français | 1 387 px | 1 216 px |

La feuille CSS transférée augmente de 612 octets gzip. Le hero raccourcit grâce à la suppression du titre redondant et à l'exemple plus simple. Les mesures de chargement locales, faites une seule fois, ne permettent pas de conclure à un gain de vitesse.

## Contrôles

- `npm run build` : 1 244 pages produites.
- `npm run check` : liens, ancres, redirects, références, recherche et internationalisation validés. Le contrôle d'internationalisation signale toujours trois traductions Completion déjà obsolètes sur la base de départ ; aucune de ces pages n'a été modifiée ici.
- `check-homepage.mjs` : textes et destinations EN/FR, exemple identique à la source exécutable, transcription et liens.
- `check-code-panels.mjs` : source, terminal, commandes multilignes, diagnostics et labels localisés.
- Chromium 159 : 130 combinaisons largeur/page/thème sur 13 largeurs de 320 à 1 920 px, puis 112 combinaisons représentatives EN/FR ; aucun débordement horizontal global mesuré.
- Copie vérifiée sur l'accueil français mobile : code source exact, `vix main.cpp` seul et `$ vix main.cpp\nTotal: 10` pour la transcription. L'accès au presse-papiers refusé affiche « Indisponible ». Les hauteurs des en-têtes ne changent pas lors du retour d'information.
- Sidebar : défilement indépendant (position du document 700 px avant/après, sidebar 240 px), thème conservant la position, disclosure au clavier, navigation `#ownership` sans rechargement, résultat de recherche vers l'ancre, code et ancres accessibles sans JavaScript.
- Firefox 162 : captures du hero mobile et de Results sur ordinateur examinées.

## Limites de qualification

Tests réalisés sur Linux x86-64 avec viewports simulés. Aucun appareil mobile physique, Safari ou WebKit disponible. Les captures Firefox vérifient le rendu, pas toute la matrice d'interactions. Les contrôles de défilement n'équivalent pas à une mesure exhaustive de Cumulative Layout Shift sur tous les appareils. Aucune modification du cœur de Vix ni déploiement de production.
