# Fichiers de projet et de paquet

Un projet Vix natif commence par un fichier : [`vix.toml`](/docs/toolchain/manifests/vix-toml/). Il nomme les cibles de construction ainsi que les fichiers sources, répertoires d'inclusion, relations et tests qui leur appartiennent. Un fichier `.cpp` autonome n'exige aucun manifeste de projet. Les fichiers de paquet, d'extension et de Registre n'interviennent que si le projet utilise ces fonctionnalités.

Les exemples de cette page ont été exécutés sur Linux x86-64 avec `vix 3.0.0-dev.127227c` installé. Le dépôt Vix examiné correspond à `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6` ; sa source CLI est [`076a8be52e91219d7ed5425770acf73f28750440`](https://github.com/vixcpp/cli/tree/076a8be52e91219d7ed5425770acf73f28750440). L'exécutable installé identifie une autre révision de développement ; l'inspection de la source et l'exécution locale sont donc des éléments distincts. Les chemins sous `.vix/` correspondent à l'état de construction observé, pas à des chemins fixes de distribution.

## Rôle de chaque fichier

| Fichier | Emplacement et responsable | Utilisation |
| --- | --- | --- |
| [`vix.toml`](/docs/toolchain/manifests/vix-toml/) | Racine du projet natif ; modifié par le développeur, créé par [`vix new`](/docs/toolchain/commands/new/) ou [`vix init`](/docs/toolchain/commands/init/) | [`vix build`](/docs/toolchain/commands/build/), [`vix run`](/docs/toolchain/commands/run/), [`vix test`](/docs/toolchain/commands/test/) et les commandes de paquets lisent le projet et ses dépendances racines. Les commandes de paquets peuvent mettre à jour les déclarations de dépendances. Conservez ce fichier avec le projet. |
| [`vix.lock`](/docs/toolchain/manifests/vix-lock/) | Racine du projet natif ; généré par la résolution des dépendances | Enregistre les versions du Registre ou les commits Git sélectionnés, le graphe et les identités du contenu. [`vix install`](/docs/toolchain/commands/install/) restaure le graphe verrouillé ; [`vix update`](/docs/toolchain/commands/update/) peut en sélectionner un nouveau. Conservez-le si des collaborateurs ou des déploiements doivent utiliser les mêmes sélections. Il ne remplace pas `vix.toml`. |
| [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/) | Racine du dépôt de paquet ; rédigé par l'auteur du paquet | Décrit l'identité du paquet, les cibles exportées et l'intégration. Requis pour un paquet proposé à l'acquisition ou à [`vix publish`](/docs/toolchain/commands/publish/). Un paquet natif possède aussi `vix.toml` pour construire ses cibles. Conservez-le avec le paquet. |
| [`vix.plugin.toml`](/docs/toolchain/manifests/vix-plugin-toml/) | Racine du dépôt source de l'extension ; rédigé par son auteur | Associe une commande d'extension installée à une cible exécutable. Requis pour le flux de sources géré par [`vix plugin`](/docs/toolchain/commands/plugin/), pas pour les projets ordinaires. Conservez-le avec les sources de l'extension. |
| [`registries.toml`](/docs/toolchain/manifests/registries-toml/) | Configuration utilisateur sous `$XDG_CONFIG_HOME/vix/registries.toml` ou `$HOME/.config/vix/registries.toml` ; `VIX_REGISTRY_CONFIG` peut choisir un autre chemin | Routage du Registre et clés publiques de confiance vérifiées indépendamment pour l'acquisition. Ce n'est pas un fichier de projet. N'enregistrez pas les choix locaux de routage ou de confiance d'un utilisateur dans la configuration du projet. |
| [`publishing.toml`](/docs/toolchain/manifests/publishing-toml/) | Configuration utilisateur sous `$XDG_CONFIG_HOME/vix/publishing.toml` ou `$HOME/.config/vix/publishing.toml` ; `VIX_PUBLISH_CONFIG` peut choisir un autre chemin | Adresses facultatives de publication dans des Registres privés et noms de variables contenant les identifiants. Les projets natifs ordinaires n'en ont pas besoin ; la voie de publication interactive officielle possède d'autres valeurs par défaut. Gardez la configuration utilisateur hors du projet. |

Un projet sans dépendance n'a pas besoin de fichier de verrouillage. Un projet qui ne fait que construire et lancer des cibles natives n'a besoin ni de manifeste de paquet, ni de manifeste d'extension, ni des deux fichiers de configuration utilisateur du Registre. Le [guide des dépendances](/docs/toolchain/dependencies/) explique les exigences déclarées, les sélections verrouillées et le contenu acquis.

## Un seul modèle de projet

Un projet est un répertoire contenant `vix.toml`. Chaque entrée [`[[targets]]`](/docs/toolchain/manifests/vix-toml/#field-targets) donne un nom, un type d'artefact et, pour les cibles compilées, des unités de traduction explicites. Les en-têtes sont trouvés par rapport aux fichiers sources ou aux répertoires d'inclusion déclarés. [`[targets.uses]`](/docs/toolchain/manifests/vix-toml/#field-targets-uses) relie les cibles du projet ; [`[[targets.package-uses]]`](/docs/toolchain/manifests/vix-toml/#field-targets-package-uses) relie une cible à l'exportation d'un paquet acquis. [`[[tests]]`](/docs/toolchain/manifests/vix-toml/#field-tests) inscrit les cibles exécutables pour le programme de tests.

| Concept | Représentation native |
| --- | --- |
| Source et en-tête | Fichiers appartenant au projet ; les sources figurent dans `targets.sources` et les racines d'inclusion sont déclarées si nécessaire. |
| Exécutable ou bibliothèque | Cible de type `executable`, `static`, `shared` ou `interface`. Une cible d'interface porte des exigences d'utilisation sans source compilée. |
| Réutilisation dans le projet | Une relation d'utilisation entre cibles et des exigences d'inclusion ou de définition publiques ou d'interface sur la bibliothèque. |
| Paquet externe | Une dépendance racine `[[packages]]`, un graphe sélectionné dans `vix.lock` et une exportation du paquet utilisée par une cible. |
| Test | Une cible exécutable et une inscription `[[tests]]`. Vix lance le programme et évalue son code de sortie ; la bibliothèque C++ de test, le cas échéant, fournit les assertions et le compte rendu des cas. |
| Configuration de construction | Le standard C++ pris en charge et les déclarations d'utilisation des cibles dans le manifeste, ainsi que des options de commande comme `--release`. Le format 1 ne comporte aucune table arbitraire de profil ou de plateforme. |

Ces concepts restent les mêmes pour un projet comportant un seul fichier source ou de nombreuses cibles. `vix.toml` est un fichier TOML déclaratif, pas un script de construction exécutable. L'analyseur du format 1 refuse les champs inconnus au lieu de les traiter comme des options de compilateur.

## D'un fichier source à un projet

### Exécuter directement un fichier source

**main.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
    vix::print("Hello, Vix!");
    return 0;
}
```

**Terminal** (la source avait déjà été compilée une fois, cet appel a donc réutilisé sa construction en cache) :

```console
$ vix main.cpp
Hello, Vix!
```

Le programme écrit avec [`vix::print()`](/docs/standard/input-output/). L'exécution directe construit si nécessaire et lance le programme. [`vix build main.cpp`](/docs/toolchain/commands/build/#one-source-file) crée plutôt un exécutable sans le lancer. Aucun manifeste de projet n'intervient.

### Nommer une cible exécutable

Déplacez le même programme dans `src/main.cpp` et ajoutez un manifeste. Cette organisation est un petit exemple, pas une convention de répertoires obligatoire :

```text
hello/
├── vix.toml
└── src/
    └── main.cpp
```

**vix.toml**

```toml
format = 1

[project]
name = "hello"

[[targets]]
name = "hello"
kind = "executable"
sources = ["src/main.cpp"]
```

**src/main.cpp** est le `main.cpp` complet présenté plus haut.

**Terminal**

```console
$ vix build --quiet
$ vix run --quiet --diagnostics=off
Hello, Vix!
```

Le moteur natif a compilé la source déclarée et lié la cible `hello`. Sur l'hôte testé, l'exécutable et les objets intermédiaires étaient sous `.vix/build/<context>/backend/` ; le composant de contexte varie selon la configuration et l'identité de la chaîne d'outils. L'arborescence source n'a pas besoin de contenir un exécutable nommé `hello`. `vix run` construit si nécessaire, puis lance la cible.

### Ajouter une unité de compilation

Le tableau `sources` répertorie chaque fichier `.cpp` à compiler. Un en-tête est inclus par ces sources ; il n'est pas une unité de compilation supplémentaire. Dans ce projet, `message.hpp` se trouve à côté de ses utilisateurs, ce qui évite de déclarer une racine d'inclusion distincte.

```text
units/
├── vix.toml
└── src/
    ├── main.cpp
    ├── message.cpp
    └── message.hpp
```

**vix.toml**

```toml
format = 1

[project]
name = "units"

[[targets]]
name = "units"
kind = "executable"
sources = ["src/main.cpp", "src/message.cpp"]
```

**src/message.hpp**

```cpp
#pragma once

const char* message();
```

**src/message.cpp**

```cpp
#include "message.hpp"

const char* message()
{
    return "Two files";
}
```

**src/main.cpp**

```cpp
#include "message.hpp"

#include <vix/Print.hpp>

int main()
{
    vix::print(message());
    return 0;
}
```

**Terminal**

```console
$ vix build --quiet
$ vix run --quiet --diagnostics=off
Two files
```

Vix ne découvre pas récursivement `src/` et ne développe pas les motifs globaux de sources dans le format 1. Ajoutez chaque fichier source compilé à la cible concernée. Le [champ des sources](/docs/toolchain/manifests/vix-toml/#field-targets-sources) décrit la validation des chemins.

### Composer bibliothèques, programmes et tests

Une bibliothèque réutilisable est une autre cible du même manifeste. Sa racine d'inclusion publique peut être transmise à un exécutable par `uses` ; les déclarations privées de la bibliothèque lui restent propres. L'[exemple de bibliothèque statique](/docs/toolchain/manifests/vix-toml/#static-library-and-executable) présente des fichiers complets et une construction observée. Le même modèle de cibles prend aussi en charge les [bibliothèques partagées](/docs/toolchain/manifests/vix-toml/#shared-library), les [cibles d'interface ne contenant que des en-têtes](/docs/toolchain/manifests/vix-toml/#interface-library) et les [cibles multiples avec un test inscrit](/docs/toolchain/manifests/vix-toml/#tests-and-multiple-targets).

Un projet peut ajouter des dépendances avec [`vix add`](/docs/toolchain/commands/add/) ou modifier les déclarations [`[[packages]]`](/docs/toolchain/manifests/vix-toml/#field-packages) prises en charge. La résolution produit `vix.lock` ; une cible utilise une exportation nommée d'un paquet par `package-uses`. L'[exemple complet d'un paquet Git local](/docs/toolchain/manifests/vix-toml/#a-project-with-a-git-package) montre cette relation depuis les sources jusqu'à la construction et l'exécution. L'acquisition depuis le Registre officiel exige en outre une confiance configurée.

[`vix test`](/docs/toolchain/commands/test/) lance les cibles exécutables inscrites. Un seul exécutable de test peut contenir des vérifications C++ ordinaires ou des cas GoogleTest, Catch2 ou doctest sans modifier le modèle de projet natif. Vix rapporte le résultat de l'exécutable ; les comptes rendus des cas propres aux frameworks relèvent de ceux-ci.

### Choisir les réglages de construction

Le manifeste peut définir `cxx-standard` pour tout le projet ou le remplacer pour une cible. Les racines d'inclusion, définitions, utilisations de cibles, utilisations de paquets et composants SDK sont propres aux cibles. Les options de commande sélectionnent la construction de développement ou de publication et l'instrumentation diagnostique. L'[exemple de configuration](/docs/toolchain/manifests/vix-toml/#language-mode-and-definitions) illustre les champs pris en charge. Le format 1 ne comprend aucun champ `[profile]`, d'option arbitraire du compilateur ou de l'éditeur de liens, de plateforme cible, de source conditionnelle ou de répertoire de sortie. Voir [`vix build`](/docs/toolchain/commands/build/#build-configuration-and-incremental-construction) pour le comportement réel des options et les limites des plateformes.

## Créer ou adopter un projet

[`vix new <path>`](/docs/toolchain/commands/new/) crée une destination avec `vix.toml` et un fichier source exécutable initial. [`vix init`](/docs/toolchain/commands/init/) crée un manifeste dans le répertoire courant sans déplacer ni interpréter les fichiers sources existants. Sa valeur initiale `targets = []` est syntaxiquement valide, mais ne fournit rien à construire ; déclarez des cibles pour les fichiers à compiler.

Vix découvre un projet natif en parcourant les répertoires parents depuis le répertoire de l'appel jusqu'à trouver `vix.toml`. Un `CMakeLists.txt` ordinaire au même niveau rend l'autorité du projet ambiguë ; choisissez un modèle pour ce répertoire. Un projet CMake existant peut rester externe et utiliser la [voie de compatibilité CMake](/docs/toolchain/commands/build/#external-cmake-projects) de Vix. Migrer vers Vix natif implique d'exprimer dans `vix.toml` les relations entre cibles prises en charge ; `vix init` ne traduit pas les configurations CMake, Make ou Meson. La [petite traduction CMake](/docs/toolchain/manifests/vix-toml/#from-cmake-to-a-native-project) montre la correspondance sans revendiquer une équivalence fonctionnelle.

## Code source

- [ProjectDiscovery.cpp: découverte de la racine du projet et de son autorité](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/ProjectDiscovery.cpp)
- [TomlParser.cpp: grammaire des manifestes natifs](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/TomlParser.cpp)
- [NativeBuildPlanner.cpp: planification des cibles natives](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeBuildPlanner.cpp)

## Documentation associée

- [Référence des champs de `vix.toml`](/docs/toolchain/manifests/vix-toml/)
- [Système de construction](/docs/toolchain/build-system/)
- [`vix build`](/docs/toolchain/commands/build/)
- [`vix run`](/docs/toolchain/commands/run/)
- [`vix test`](/docs/toolchain/commands/test/)
- [Dépendances](/docs/toolchain/dependencies/)
- [Diagnostics](/docs/diagnostics/)
