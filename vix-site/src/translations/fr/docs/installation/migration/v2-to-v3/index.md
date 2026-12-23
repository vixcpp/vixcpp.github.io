# Migrer de Vix 2.x vers Vix 3.x

Vix 3.x est la génération actuelle de Vix. Vix 2.x n’est plus maintenu ni pris en charge. Une application Vix 2 ne fonctionne pas telle quelle avec Vix 3 : son modèle applicatif, ses interfaces et son parcours de développement diffèrent. Le code C++ ordinaire indépendant de ces interfaces peut rester réutilisable.

## Pourquoi Vix a évolué

Vix 2 réunissait un environnement de développement C++ et de nombreuses fonctions applicatives : création de projet, dépendances, modules d’exécution, services web, tests et déploiement. Il devenait difficile de définir la responsabilité des fondations de la plateforme et de maintenir un développement C++ généraliste sans dépendre de concepts propres aux applications.

Nous avons organisé Vix 3 autour du [Standard](/docs/standard/), des [Domaines](/docs/domains/), du [Toolchain](/docs/toolchain/), du [Registry](/docs/toolchain/registry/) et des paquets réutilisables. Chaque Domaine peut être utilisé selon ses propres dépendances. Le Toolchain construit des projets natifs sans imposer de modèle d’application web. Les fonctions applicatives propres au web peuvent évoluer séparément. Cette organisation change la déclaration des projets, la résolution des dépendances et les interfaces utilisées dans le code.

Le [README de Vix 2.9.0](https://github.com/vixcpp/vix/blob/v2.9.0/README.md) décrit l’ancienne plateforme et ses parcours. La [documentation historique](https://github.com/vixcpp/vix/tree/v2.9.0/docs) traite d’autres sujets Vix 2. Les [versions Vix 2.9.0](https://github.com/vixcpp/vix/releases/tag/v2.9.0) et les [archives de distribution](/downloads/archive/) conservent les artefacts historiques. L’[historique Vix 3](/releases/) décrit la génération actuelle.

## Choisir un parcours

### Conserver Vix 2 pour une application existante

Vous pouvez conserver une distribution Vix 2 isolée et son SDK correspondant pendant la préparation d’une migration. Cette possibilité ne rétablit ni maintenance ni prise en charge : n’attendez pas de correctifs ou de nouvelles versions Vix 2. Préservez le code, les dépendances, la configuration de construction et l’installation exacte nécessaires pour reproduire l’application. Vérifiez quel exécutable `vix` votre terminal sélectionne avant de construire.

### Passer à Vix 3

Planifiez une migration de projet, pas un remplacement d’exécutable ou une conversion automatique du manifeste. Inventoriez les interfaces Vix 2, modules, paquets, fichiers générés, configuration CMake, tâches CI et hypothèses de déploiement. Identifiez le code C++ indépendant que vous pouvez conserver. Adaptez le reste aux interfaces Vix 3 ou à une couche applicative appropriée.

| Ancien élément du projet | Orientation Vix 3 |
| --- | --- |
| `vix.app`, modules et construction applicative générée | Déclarez les cibles et sources natives dans [`vix.toml`](/docs/toolchain/manifests/vix-toml/). Les projets CMake externes suivent un parcours de compatibilité distinct. |
| Dépendances résolues et profils SDK | Déclarez les paquets disponibles avec la [gestion des dépendances](/docs/toolchain/dependencies/) et examinez [`vix.lock`](/docs/toolchain/manifests/vix-lock/). Utilisez une distribution hôte complète et cohérente. |
| API du framework et cycle de vie applicatif | Utilisez les interfaces pertinentes du [Standard](/docs/standard/) et des [Domaines](/docs/domains/). Choisissez une couche applicative pour les fonctions hors périmètre Vix 3. |
| Options CLI et automatisation | Consultez l’[index des commandes Vix 3](/docs/toolchain/commands/) ; des noms identiques n’impliquent pas les mêmes options ou résultats. |

Le [système de construction](/docs/toolchain/build-system/) natif prend `vix.toml` pour source du projet. Un ancien `vix.app` ou `CMakeLists.txt` ne peut pas simplement être renommé en manifeste natif. Recréez délibérément les cibles et déclarations de dépendances.

## Migrer par étapes

1. Sauvegardez le projet et notez la version Vix 2, les profils SDK, les paquets, les fichiers de construction et les commandes CI qui fonctionnent. Décidez si l’ancien environnement doit rester disponible.
2. [Installez Vix 3](/docs/installation/) dans un répertoire de version distinct. Ne le placez pas avant l’ancien dans `PATH` tant que vous n’êtes pas prêt à le sélectionner. [Vérifiez](/docs/installation/verification/) sa distribution.
3. Créez un petit [projet natif](/learn/first-project/) pour comprendre la structure Vix 3. Recréez vos cibles dans [`vix.toml`](/docs/toolchain/manifests/vix-toml/) et placez-y le code C++ réutilisable.
4. Examinez les dépendances une à une. Utilisez [`vix add`](/docs/toolchain/commands/add/) pour un paquet réellement disponible, [`vix install`](/docs/toolchain/commands/install/) pour matérialiser les sélections verrouillées et [`vix update`](/docs/toolchain/commands/update/) lorsque vous les changez volontairement. Examinez [`vix.lock`](/docs/toolchain/manifests/vix-lock/) et les exportations des paquets ; un ancien module n’est pas automatiquement un paquet Vix 3.
5. Remplacez les interfaces Vix dans le code selon la documentation du Standard, du Domaine ou du paquet concerné. Testez la propriété des ressources, les erreurs et le comportement sur vos plateformes. Pour le code d’application web, considérez Rix ci-dessous ; aucune traduction automatique des API n’existe.
6. Mettez à jour l’éditeur, les chemins du compilateur et du SDK, les tâches CI et les scripts de déploiement. Utilisez les références Vix 3 de [`vix new`](/docs/toolchain/commands/new/), [`vix init`](/docs/toolchain/commands/init/), [`vix build`](/docs/toolchain/commands/build/), [`vix run`](/docs/toolchain/commands/run/), [`vix dev`](/docs/toolchain/commands/dev/) et [`vix test`](/docs/toolchain/commands/test/) selon vos besoins. Construisez, lancez et comparez le comportement réel sur les hôtes visés.

## Applications web et Rix

[Rix](https://www.rixcpp.org/) est le framework web C++ natif de Softadastra. Son [code source](https://github.com/rixcpp/rix) fournit routes, requêtes, réponses et middlewares au-dessus des fondations de Vix. Rix dépend de Vix ; Vix ne dépend pas de Rix. Vix reste généraliste, tandis que Rix prend en charge la couche applicative web et les bibliothèques associées.

Rix peut convenir aux anciennes applications web Vix 2 grâce à une organisation applicative familière. Il s’agit d’un projet distinct avec sa propre API, sa propre architecture et sa propre feuille de route, pas d’une copie de Vix 2 ni d’une couche de compatibilité directe. Sa conception poursuit quatre objectifs : performance, efficacité des ressources matérielles, prévisibilité du comportement et simplicité de développement. La [documentation publiée de Rix Framework 0.1.0](https://www.rixcpp.org/docs/) couvre son interface applicative établie ; vérifiez chaque paquet et interface avant d’utiliser des fonctions plus récentes ou expérimentales. Adaptez explicitement routes, gestionnaires, middlewares et cycle de vie.

## Remplacer l’ancienne installation après avoir choisi la migration

Si vous choisissez un remplacement complet, sauvegardez d’abord les projets et données locales, identifiez les dépendances et vérifiez que l’ancien environnement n’est plus nécessaire. La CLI signée Vix 2.9.0 fournit `vix uninstall --sdk-list` pour inspecter les profils SDK séparés. N’utilisez `vix uninstall --sdk-all` que pour les profils devenus inutiles. Prévisualisez la suppression de la CLI avec `vix uninstall --dry-run`, puis exécutez `vix uninstall` si le résultat correspond à votre décision. La suppression des profils et de la CLI sont distinctes.

`vix uninstall --purge` efface les données Vix locales sous `~/.vix` ; cette option ne fait pas partie d’une migration normale. D’autres versions Vix 2 et modes d’installation peuvent différer : suivez les instructions de l’installation réellement présente. Vix 3 ne fournit pas `vix uninstall`. Si vous conservez deux générations dans des répertoires distincts, sélectionnez explicitement l’exécutable voulu et vérifiez `type -a vix` et `vix --version` dans les terminaux de type Unix. Sous Windows, utilisez `Get-Command vix -All` et `vix --version` dans PowerShell.

Après avoir sélectionné Vix 3, réalisez le [premier programme](/learn/first-program/) et le [premier projet](/learn/first-project/) avant de migrer une application plus vaste.
