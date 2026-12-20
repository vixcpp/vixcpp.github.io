# Ce que la version Vix 3.0.0 a qualifié

Vix 3.0.0 est [une plateforme de programmation C++ pour le développement de logiciels natifs](/docs/). Un artefact de publication doit être identifié par son contenu et son dossier de publication, pas seulement par un numéro de version. La publication 3.0.0 montre pourquoi : une première distribution limitée à Linux a été remplacée par une distribution corrigée pour cinq hôtes sous le même numéro de version.

## Deux séquences de publication

La publication initiale du 14 décembre 2026 utilisait le [commit source `fa7bbb0`](https://github.com/vixcpp/vix/commit/fa7bbb0153c202f32dbd1630473c537d0ac762c8), le manifeste signé de séquence 192 et une archive hôte Linux x86-64 GNU. Sa qualification consignée comprenait les tâches de publication et, pour cette archive, un contrôle local du téléchargement, de l’empreinte, de la signature, de l’extraction et d’un programme autonome. Ces résultats s’appliquent à l’artefact initial, pas à la distribution complète ultérieure.

La publication corrigée du 14 décembre 2026 utilisait le [commit source `53e3ca9`](https://github.com/vixcpp/vix/commit/53e3ca96b8f89355fa272e1c937568025de93f05) et le manifeste signé de séquence 193. La [version GitHub actuelle](https://github.com/vixcpp/vix/releases/tag/v3.0.0) répertorie cinq archives hôtes natives complètes : Linux x86-64 GNU, Linux ARM64 GNU, Windows x86-64 MSVC, macOS Intel et macOS Apple Silicon. Chaque archive inclut son SDK natif correspondant ainsi que les répertoires des SDK cibles Android ARM64 API 21, Android x86-64 API 21 et WASI Preview 2. Ces SDK cibles ne sont pas des téléchargements distincts de la version actuelle. Le nom de l’archive Linux x86-64 de remplacement comporte le suffixe `-r2`.

Un manifeste signé et une clé publique indépendante à laquelle on fait confiance peuvent établir que les octets téléchargés correspondent à l’entrée de version prévue. Ils n’établissent pas qu’une archive s’exécutera sur toute machine d’architecture similaire ni que chaque opération des domaines est qualifiée sur chaque cible. Le [catalogue des téléchargements](/downloads/) et les [instructions de vérification](/docs/installation/verification/) identifient les artefacts actifs et la procédure.

## Portée de la qualification

Les contrôles de publication consignés comprennent l’extraction et le déplacement des archives natives sur les exécuteurs CI correspondants. La compilation croisée pour les SDK cibles a été exercée à partir de l’archive hôte complète Linux x86-64. Les compilations croisées équivalentes depuis les quatre autres hôtes, l’exécution sur appareil Android, la notarisation macOS et toutes les versions des systèmes d’exploitation étaient hors de ce périmètre. Ce rapport n’établit pas l’exécution indépendante de chaque archive finale.

La [documentation des plateformes](/docs/platforms/) et le chapitre de plateforme de chaque domaine donnent des indications plus précises sur les capacités. Une construction réussie ou une archive signée ne représente qu’une partie des éléments de publication ; ce n’est ni une mesure de performance ni une certification de sécurité indépendante.
