# Apprendre Vix.cpp

La section Apprendre présente la manière dont les composants de Vix fonctionnent ensemble. Les pages de la [documentation](/docs/) détaillent les contrats des commandes et interfaces individuelles. Suivez les étapes ci-dessous dans l’ordre, ou commencez par le sujet dont vous avez besoin. Les guides d’apprentissage publiés couvrent actuellement un premier programme et un premier projet ; la documentation technique liée présente les étapes suivantes sans faire passer des brouillons inachevés pour des chapitres complets.

## 1. Installer Vix et lancer un premier programme

Commencez avec une [distribution hôte publiée](/docs/installation/) et un compilateur C++20 compatible. Consultez les [prérequis de plateforme](/docs/platforms/) et les instructions de [vérification des versions](/docs/installation/verification/) pour l’archive utilisée.

Le [premier programme](/learn/first-program/) montre un seul fichier `main.cpp`. Lancez-le directement avec `vix main.cpp` ; la chaîne d’outils le compile si nécessaire, puis l’exécute. La [commande run](/docs/toolchain/commands/run/) explique les arguments, les répertoires de travail, les flux standards, le cache et le code de sortie. Un fichier source unique n’a pas besoin de manifeste de projet.

## 2. Créer un projet natif

Le [premier projet](/learn/first-project/) crée un projet avec [`vix.toml`](/docs/toolchain/manifests/vix-toml/). Consultez [`vix new`](/docs/toolchain/commands/new/) pour partir d’un nouveau répertoire, ou [`vix init`](/docs/toolchain/commands/init/) pour adopter un répertoire existant. Un manifeste natif déclare les cibles, fichiers sources, tests et relations ; la [référence du manifeste](/docs/toolchain/manifests/vix-toml/) décrit les champs pris en charge.

[`vix build`](/docs/toolchain/commands/build/) construit les artefacts. [`vix run`](/docs/toolchain/commands/run/) construit si nécessaire et exécute un programme sélectionné. Sur la voie native qualifiée Linux x86-64, le moteur de construction Vix n’exige ni CMake ni Ninja. Les autres hôtes publiés et certains cas de compatibilité ont d’autres exigences, décrites dans le [système de construction](/docs/toolchain/build-system/) et les [plateformes prises en charge](/docs/platforms/).

## 3. Utiliser le modèle de programmation

[Standard](/docs/standard/) fournit aux opérations un vocabulaire commun pour la réussite, l’échec, la propriété, l’achèvement et le temps. Commencez par les [résultats et erreurs](/docs/standard/results-errors/) : il faut vérifier un résultat avant d’utiliser sa valeur, et l’identité d’une erreur apporte plus qu’un texte affiché. Poursuivez avec l’[achèvement et l’annulation](/docs/standard/completion-cancellation/) et le [temps et les échéances](/docs/standard/time/) pour les opérations qui dépassent un seul appel synchrone.

Pour les interactions ordinaires, consultez les [entrées et sorties](/docs/standard/input-output/) pour [`vix::input()`](/docs/reference/standard/functions/input/) et [`vix::print()`](/docs/reference/standard/functions/print/), puis les [arguments](/docs/standard/arguments/) pour [`vix::args()`](/docs/reference/standard/functions/args/) et [`vix::Arguments`](/docs/reference/standard/types/arguments/). Ces guides décrivent les signatures réelles et les restrictions de plateforme. Ils sont plus utiles que de remplacer chaque type de la bibliothèque standard C++ par un type propre à Vix.

## 4. Gérer les ressources et utiliser les domaines

Les [domaines](/docs/domains/) appliquent les contrats de Standard aux capacités du système. Les [premiers pas avec Files](/docs/domains/files/getting-started/) présentent un chemin et un fichier ouvert ; la [propriété des ressources](/docs/domains/files/resource-ownership/) explique la fermeture, les déplacements et la gestion des échecs. Poursuivez avec la [lecture](/docs/domains/files/reading-files/) et l’[écriture](/docs/domains/files/writing-files/) si ces opérations vous concernent.

Les chapitres publiés sur [Process](/docs/domains/process/), [Network](/docs/domains/network/), [Concurrency](/docs/domains/concurrency/), [TLS](/docs/domains/tls/) et [HTTP](/docs/domains/http/) présentent les autres capacités système. Chacun dispose aussi d’une [référence API individuelle](/docs/reference/). Lisez les limites de plateforme et de ressources de chaque domaine avant de les combiner.

## 5. Développer et tester un projet

Utilisez [`vix dev`](/docs/toolchain/commands/dev/) pour la boucle de développement continu prise en charge, [`vix test`](/docs/toolchain/commands/test/) pour les tests inscrits et [`vix fmt`](/docs/toolchain/commands/fmt/) pour formater les sources. Ces commandes ont des effets distincts : le formatage ne teste pas le comportement, et la construction n’exécute pas un programme. L’[index des commandes](/docs/toolchain/commands/) regroupe leurs options et les commandes associées.

## 6. Gérer les dépendances et diagnostiquer les échecs

La [gestion des dépendances](/docs/toolchain/dependencies/) relie les déclarations de `vix.toml`, les sélections exactes de [`vix.lock`](/docs/toolchain/manifests/vix-lock/), le contenu acquis des paquets et les artefacts de construction. [`vix add`](/docs/toolchain/commands/add/) déclare et résout une exigence. [`vix install`](/docs/toolchain/commands/install/) matérialise un graphe verrouillé ; [`vix update`](/docs/toolchain/commands/update/) sélectionne de nouveau ; [`vix remove`](/docs/toolchain/commands/remove/) retire une exigence racine. Le [guide du Registre](/docs/toolchain/registry/) explique la confiance envers la source et le comportement de son cycle de vie.

Lorsqu’une commande échoue, conservez l’identité et les notes de son diagnostic. L’[index des diagnostics](/docs/diagnostics/) mène aux entrées individuelles ; la [classification](/docs/diagnostics/classification/) explique quels éléments les étayent. Un programme qui se termine avec un code non nul et une construction qui échoue n’ont pas les mêmes causes.

## Éditeurs et étapes suivantes

Utilisez un éditeur C++ avec le compilateur et le SDK choisis pour le projet. Ce site ne publie pas encore de guide d’intégration vérifié pour un éditeur particulier ni d’extension officielle d’éditeur. Conservez `vix.toml` comme déclaration de construction du projet et utilisez les résultats des commandes [build](/docs/toolchain/commands/build/), [test](/docs/toolchain/commands/test/) et [fmt](/docs/toolchain/commands/fmt/) de la CLI pour vérifier un changement.

Pour les déclarations précises, consultez la [référence API](/docs/reference/) de Standard ou du domaine concerné. L’[inventaire de couverture](/docs/reference/coverage/) consigne la révision du code source examinée et les limites restantes.
