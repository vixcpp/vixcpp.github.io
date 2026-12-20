# Invocation de la CLI et options globales

L’exécutable 3.0.0 accepte `vix <command> [options]`, `vix <source.cpp> [options] [-- program-args...]` et `vix help <command>`. Exécutez `vix help` pour voir la liste des commandes enregistrées et `vix help build`, ou un autre nom enregistré, pour connaître son utilisation. La forme directe `.cpp` suit le flux de travail Run. Les commandes `vix try` et `vix uninstall` ne font pas partie de la version publiée ; les anciennes installations de Vix peuvent proposer des commandes différentes.

La CLI reconnaît `--verbose`, `--quiet` ou `-q`, `--help` ou `-h`, et `--version` ou `-v` avant une commande intégrée. Les options de verbosité fonctionnent aussi après le nom d’une commande intégrée. Répéter le même mode de verbosité n’en change pas le sens ; combiner verbose et quiet provoque une erreur d’arguments avec le code de sortie 2. `-v` demande la version ; ce n’est **pas** un alias de verbose. `vix help <command>` et un `--help` placé en tête des options d’une commande affichent son aide.

Une commande Run ou Dev transmet tout ce qui suit `--` à l’application. Par exemple, `vix run main.cpp -- --verbose -q` livre ces deux paramètres au programme au lieu de modifier la sortie de Vix. Une extension installée reçoit ses propres arguments sans que Vix les analyse comme options d’une commande intégrée. Les groupes `--compiler`, `--linker` et `--cmake` documentés sur les pages des commandes concernées possèdent leurs propres règles de terminaison ; utilisez la limite `--` pour les arguments du programme.

## Emplacement et priorité

Pour les commandes intégrées, `vix --verbose build` et `vix build --verbose` sélectionnent le même mode de présentation détaillé ; `vix --quiet build` et `vix build --quiet` sélectionnent le mode silencieux. La même règle d’emplacement s’applique à `run`. Dans des tests isolés, les deux formes silencieuses de Build ont réussi sans sortie ordinaire, tandis que les deux formes silencieuses de Run ont encore affiché la sortie du programme. Les exécutions détaillées ont montré un travail différent parce que la première invocation a compilé et que la suivante a réutilisé son artefact ; l’emplacement de l’option ne force pas une reconstruction.

Combiner `--verbose` et `--quiet` d’un côté ou de l’autre d’une commande intégrée provoque une erreur d’arguments ([`error[A0000]`](/docs/diagnostics/A0000/), code de sortie 2). Les options qui suivent `--` dans une invocation Run ou Dev appartiennent au programme. Une extension exécutable installée représente une autre limite d’aiguillage : les options globales avant son nom agissent sur Vix, tandis que les paramètres après son nom, dont `--help`, `--verbose`, `--quiet` et `--`, sont transmis à l’extension. Consultez [`vix plugin`](/docs/toolchain/commands/plugin/) pour ce contrat.

## Sortie et échecs

Les lignes ordinaires d’état et d’activité appartiennent à la chaîne d’outils ; le programme de l’utilisateur conserve ses flux standards d’entrée, de sortie et d’erreur. Le mode silencieux réduit les messages de réussite de la chaîne d’outils sans masquer les erreurs. Le mode détaillé expose davantage d’éléments techniques pris en charge. `NO_COLOR` désactive le style ANSI ; les diagnostics redirigés sont du texte brut. Un diagnostic sans coordonnées dans le code source ne reçoit pas un fichier ou une ligne inventés. La [référence des diagnostics](/docs/diagnostics/) explique les codes et le modèle des éléments probants.

Un code de sortie appartient à l’opération. Par exemple, `vix fmt --check` utilise 1 pour signaler des différences, tandis que `vix test` natif utilise 1 quand des tests échouent et 2 quand la préparation ou la compilation échoue. Run conserve le code de sortie du programme exécuté. N’interprétez pas tout code non nul comme une erreur de compilation ; consultez la [référence de la commande](/docs/toolchain/commands/) choisie et le message du diagnostic.

## Variables d’environnement pertinentes

Ces variables sont lues ou écrites par des chemins de la chaîne d’outils publiée. Une variable interne dans l’arborescence source ne devient pas automatiquement une interface de configuration stable.

| Variable | Portée |
| --- | --- |
| `CXX`, `CC` | Sélection d’un compilateur externe et identité de construction lorsque le chemin natif ou de compatibilité concerné les utilise. Le compilateur et l’éditeur de liens restent des prérequis externes. |
| `AR` | Outil d’archivage des cibles de bibliothèques statiques sur le chemin du moteur natif Linux. Il est invoqué comme exécutable externe. |
| `LDFLAGS` | Arguments supplémentaires de l’éditeur de liens sur le chemin du moteur natif Linux ; ils participent à la signature d’édition de liens. Les autres moteurs peuvent interpréter différemment cette variable conventionnelle. |
| `PATH` | Recherche des exécutables de compilation, de construction, de Git et des autres outils externes. Vix n’inclut pas une chaîne complète de compilation C++. |
| `CMAKE_PREFIX_PATH` | Les préfixes CMake existants sont conservés lorsque la CLI ajoute en tête le préfixe de son SDK sélectionné pour les flux de compatibilité ou les projets CMake externes. |
| `VIX_REGISTRY_CONFIG` | Chemin explicite du [fichier utilisateur de routage et de confiance du registre](/docs/toolchain/manifests/registries-toml/). |
| `VIX_PUBLISH_CONFIG` | Chemin explicite du [fichier utilisateur de configuration de publication](/docs/toolchain/manifests/publishing-toml/) pour un registre privé. |
| `VIX_REGISTRY_TOKEN` | Identifiant de publication non interactif pour le registre officiel. Gardez sa valeur hors du contrôle de version et des journaux. |
| `XDG_CONFIG_HOME`, `HOME` | Emplacement de configuration utilisateur par défaut en l’absence de chemin explicite. Sous Windows, les chemins de repli applicables utilisent `USERPROFILE`. |
| `XDG_DATA_HOME` | Emplacement des données des extensions gérées sur les plateformes utilisant les répertoires XDG. |
| `XDG_CACHE_HOME`, `HOME` | Emplacement du stockage de contenu des paquets ; l’acquisition hors ligne nécessite un contenu local vérifié. |
| `XDG_STATE_HOME`, `HOME` | État durable authentifié du cycle de vie du registre et de la confiance. Ne le supprimez pas pour contourner une révocation connue. |
| `NO_COLOR` | Supprime les couleurs ANSI des diagnostics, même lorsqu’un terminal est connecté. `TERM` intervient aussi dans la détection des capacités du terminal ; il ne configure pas le thème Vix. |
| `ASAN_OPTIONS`, `UBSAN_OPTIONS` | Paramètres d’exécution des assainisseurs hérités par un programme enfant. Le chemin Run peut ajouter des paramètres de transport des rapports tout en conservant les valeurs existantes. Ces paramètres d’exécution externes ne garantissent pas une classification de diagnostic Vix donnée. |
| `LD_LIBRARY_PATH` | Sur les chemins Run Linux applicables, Vix peut placer en tête les emplacements des bibliothèques d’exécution empaquetées pour le processus enfant tout en conservant la valeur existante. |
| `VIX_LOG_LEVEL` | Seuil du journal : `trace`, `debug`, `info`, `warn`, `error` ou `critical` ; les alias `warning`, `err` et `fatal` sont acceptés. Une valeur invalide produit un diagnostic d’arguments. |

`VIX_HOME` et les reçus d’installation appartiennent aux chemins expérimentaux de distribution gérée. Ils ne sont pas nécessaires pour exécuter une version extraite manuellement. La CLI définit certaines variables pour les processus enfants et la sélection du SDK ; ces détails d’implémentation ne doivent pas être traités comme un second manifeste de projet. Pour l’organisation du SDK et la correspondance des versions, consultez [Installation](/docs/installation/).

L’implémentation lit aussi des paramètres internes de développement tels que `VIX_NATIVE_ENGINE_PLANNER`, `VIX_GRAPH_EXECUTOR` et `VIX_SELECTED_SDK_PREFIX`. Ils ne constituent pas des contrats publics de configuration du projet. La dernière valeur, en particulier, est définie par la CLI après la sélection du SDK correspondant ; substituer manuellement un préfixe peut empêcher la concordance des versions.

## Code source

- [Dispatch.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/Dispatch.cpp) analyse les options communes et répartit les commandes.
- [CLI.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/CLI.cpp) implémente la présentation de la CLI et la configuration commune.

## Documentation associée

- [Index des commandes](/docs/toolchain/commands/)
- [Diagnostics de la chaîne d’outils](/docs/diagnostics/)
- [Installation](/docs/installation/)
