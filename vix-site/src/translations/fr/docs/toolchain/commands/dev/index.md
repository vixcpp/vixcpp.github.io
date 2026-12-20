# `vix dev`

`vix dev [target] [options] [-- program-args...]` construit et lance l'exécutable d'un projet natif, puis surveille les fichiers pertinents du projet. Lorsqu'un fichier change, la commande arrête le processus enfant, reconstruit la cible et lance un nouveau processus si la construction réussit. Il s'agit d'un redémarrage du processus, pas d'un rechargement à chaud dans le même processus. Utilisez [`vix run`](/docs/toolchain/commands/run/) pour une exécution unique et [`vix build`](/docs/toolchain/commands/build/) pour construire sans exécuter.

La source du CLI examinée correspond à la révision `076a8be52e91219d7ed5425770acf73f28750440` de Vix `3.0.0-dev`. Les sessions locales ont utilisé l'installation distincte `vix 3.0.0-dev.127227c` sur Linux x86-64.

## Aide de la commande

`vix help dev` et `vix dev --help` affichent :

```text
Usage:
  vix dev [target] [options] [-- program-args...]

For native Vix projects, build and restart a target as project files change.
External CMake projects currently run once; automatic watching is not available.

Options:
  -d, --dir <path>          Project directory
  -r, --release             Build with release settings
  --cwd <path>              Runtime working directory
  --env <K=V>               Override a runtime variable (shell variables are inherited)
  --verbose                 Show additional output
  -q, --quiet               Reduce command output

  -h, --help                Show this help

Advanced:
  -m, --cmake <args...>    Configure arguments for external CMake projects
  Groups end at another group or Vix option; -- starts program arguments.

Diagnostics:
  Recommended diagnostics are enabled by default when Vix controls compilation.
  --san                     ASan + UBSan
  --asan                    Detect memory-safety errors
  --ubsan                   Detect undefined behavior
  --tsan                    Detect data races
  --diagnostics=off         Disable automatic diagnostics

Examples:
  vix dev
  vix dev app
  vix dev app -- --port 8080
```

L'aide de la source examinée ajoute une ligne sur les restrictions des assainisseurs sous Windows, absente de l'aide du CLI installé. Les exemples locaux ne valident pas le comportement sous Windows.

## Session de développement native

Le moteur natif nécessite un compilateur C++, un éditeur de liens et le SDK Vix installé. Ce projet n'exige ni CMake ni Ninja.

**vix.toml**

```toml
format = 1
[project]
name = "dev-guide"

[[targets]]
name = "app"
kind = "executable"
sources = ["main.cpp"]
```

**main.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
    return vix::print("First") ? 0 : 1;
}
```

La session de durée limitée a commencé avec cette source. Après la première sortie, `First` a été remplacé par `Second`. La modification incorrecte ci-dessous a ensuite été enregistrée, puis corrigée pour afficher `Recovered`. SIGINT a terminé la session avec le code de sortie 0. Les flux stdout et stderr ont été capturés séparément.

**Sortie stdout de l'application**

```console
$ vix dev app --diagnostics=off
First
Second
Recovered
```

**Sortie stderr de la chaîne d'outils**

```text
Compiling app...
Compiling app 0.77s
Linking app 0.08s
Compiling app...
Compiling app 0.79s
Linking app 0.07s
Compiling app 0.01s
error[R0000]: native dev build failed: native Engine task graph failed; compile:app:0 exited 1: main.cpp:1:10: fatal error: absent.hpp: No such file or directory
                  1 | #include "absent.hpp"
                    |          ^~~~~~~~~~~~
              compilation terminated.

Compiling app...
Compiling app 0.76s
Linking app 0.08s
```

**Modification provoquant un échec**

```cpp
#include "absent.hpp"

int main()
{
    return 0;
}
```

Le numéro de ligne correspond à cette modification. L'enveloppe générale [`error[R0000]`](/docs/diagnostics/R0000/) accompagne les éléments fournis par le compilateur. Après l'échec, Vix attend un autre changement et ne lance pas un ancien artefact comme si la construction avait réussi. Les durées et le libellé des messages du compilateur varient selon la machine.

## Chemins surveillés et cycle de vie du processus

Le système de surveillance natif observe récursivement la racine du projet. Les chemins pertinents comprennent `vix.toml`, `vix.lock`, les extensions de sources et d'en-têtes C/C++, `.ipp` et `.inl`. La création, la modification, la suppression et le renommage peuvent déclencher une autre construction. `.vix`, les répertoires de gestion de versions, `node_modules` et `.cache` sont ignorés. Les événements rapprochés du système de fichiers sont regroupés. Les modifications hors de la racine, dont certaines modifications de dépendances, ne déclenchent pas nécessairement un cycle.

Chaque cycle utilise le planificateur de construction natif et peut réutiliser des artefacts. Après la fin normale d'un processus enfant, Vix continue d'attendre. L'échec d'un processus enfant est signalé et Vix continue également d'attendre. Le processus enfant gère lui-même son nettoyage ordonné lors de l'arrêt. Dans la source examinée, la surveillance native n'est pas disponible sous Windows ; la session ci-dessus établit uniquement le comportement sous Linux.

`vix dev main.cpp` est refusé : cette commande publique accepte une cible de projet, pas un fichier autonome. Utilisez l'[exécution directe d'un fichier source](/docs/toolchain/commands/run/) pour les programmes composés d'un seul fichier. Sélectionnez un exécutable nommé si le projet contient plusieurs cibles pouvant être lancées. Un projet sans une telle cible ne peut pas lancer de processus enfant.

## Arguments, environnement et flux

`--` termine l'analyse des options de Vix. Par exemple, `vix dev app -- first "two words"` transmet deux arguments à chaque redémarrage ; l'interpréteur de commandes traite d'abord les guillemets. `--dir` sélectionne le point de départ de la découverte du projet, tandis que `--cwd` sélectionne le répertoire de travail du processus enfant. `--env K=V` remplace une variable héritée de ce processus et peut être répété. Ces remplacements ne configurent pas le compilateur. Le processus enfant utilise les flux standards décrits pour [`vix run`](/docs/toolchain/commands/run/) ; le mode silencieux ne transforme pas sa sortie en progression de la chaîne d'outils.

## Options publiques

| Option | Effet |
|---|---|
| [`-d, --dir <path>`](#project-directory) | Sélectionner le projet. |
| [`-r, --release`](#release-construction) | Sélectionner la construction de publication. |
| [`--cwd <path>`](#runtime-working-directory) | Définir le répertoire du processus enfant. |
| [`--env <K=V>`](#environment-overrides) | Définir une variable du processus enfant. |
| [`--verbose`, `-q, --quiet`](#output-controls) | Contrôler la sortie de Vix. |
| [`-h, --help`](#command-help) | Afficher l'aide. |
| [`-m, --cmake <args...>`](#external-cmake-projects) | Transmettre les arguments de configuration à CMake externe. |
| [`--san, --asan, --ubsan, --tsan`](#diagnostic-instrumentation) | Sélectionner l'instrumentation par assainisseur. |
| [`--diagnostics=off`](#diagnostic-instrumentation) | Désactiver les diagnostics automatiques. |

### Répertoire du projet

`-d path` et `--dir path` désignent le point de départ de la découverte du projet. Une valeur absente constitue une erreur d'argument. Un répertoire contenant à la fois `vix.toml` et `CMakeLists.txt` rend l'autorité du projet ambiguë. L'option ne change pas le répertoire de l'interpréteur de commandes.

### Construction de publication

`-r` et `--release` sélectionnent la construction de publication plutôt que celle de développement par défaut. Ce réglage agit sur la configuration de construction et le choix des artefacts, pas sur les arguments transmis à l'application. Voir les [configurations de construction](/docs/toolchain/commands/build/).

### Répertoire de travail à l'exécution

`--cwd path` sélectionne un répertoire existant pour le processus enfant. Un répertoire invalide empêche son lancement. Ce chemin est distinct de `--dir` et du répertoire d'état de construction.

### Modifications de l'environnement

`--env K=V` exige une clé non vide. Une valeur vide est admise et, si une clé est définie plusieurs fois, la dernière affectation prévaut pour le processus enfant. Les autres variables de l'interpréteur de commandes sont héritées.

### Contrôle de la sortie

`--verbose` affiche davantage de détails sur la construction. `--quiet` ou `-q` réduit la progression de Vix. Ces options ne peuvent pas être combinées. Les flux stdout et stderr de l'application restent ceux de l'application.

### Instrumentation diagnostique

Les diagnostics recommandés sont sélectionnés par défaut lorsque Vix contrôle la compilation. `--san` combine AddressSanitizer et UndefinedBehaviorSanitizer ; `--asan`, `--ubsan` et `--tsan` demandent chacun un mode particulier. `--diagnostics=off` désactive la sélection automatique. Les demandes explicites incompatibles produisent un conflit. Les assainisseurs automatiques sont désactivés sous Windows ; les modes explicites exigent une chaîne d'outils GCC ou Clang compatible. L'instrumentation seule ne démontre pas l'existence d'un défaut à l'exécution. Voir les [diagnostics d'exécution](/docs/toolchain/commands/run/).

### Projets CMake externes

`vix dev` emprunte une voie de compatibilité CMake externe une seule fois, puis se termine lorsque le programme finit ; cette voie ne fournit pas la surveillance native continue. `-m` ou `--cmake` transmet des arguments de configuration à CMake. Elle nécessite CMake, un générateur, un compilateur et les dépendances du projet. Dans un petit projet CMake local, `vix dev app --quiet` a affiché `External project` et s'est terminé avec 0. Il a aussi affiché des messages de compatibilité concernant `build-dev/` et l'arrêt ; ils n'établissent pas une surveillance continue. La configuration native du compilateur et de l'éditeur de liens appartient à [`vix.toml`](/docs/toolchain/manifests/vix-toml/).

Le projet CMake externe utilisé pour cette observation contenait :

**CMakeLists.txt**

```cmake
cmake_minimum_required(VERSION 3.20)
project(external_example LANGUAGES CXX)
enable_testing()
add_executable(app main.cpp)
add_test(NAME simple COMMAND app)
```

**main.cpp**

```cpp
#include <cstdio>

int main()
{
    std::puts("External project");
    return 0;
}
```

Cette source CMake externe utilise la bibliothèque C++ standard, car le projet CMake ne déclare aucune dépendance au SDK Vix. La sortie stdout capturée lors de son exécution unique par dev était :

```console
$ vix dev app --quiet
External project
Configuring project for watch mode (build-dev/).
Finished rebuilding
Dev server stopped cleanly (lifetime ~300ms).
```

## Échecs et limites

Pour un projet natif ayant des dépendances du Registre, chaque tentative de construction doit encore préparer le contenu verrouillé des paquets. Si des métadonnées authentifiées du Registre révoquent une version verrouillée, la session de développement ne peut pas lancer un nouvel exécutable issu de cette construction ; corriger seulement le code source ne résout pas cet échec. Résolvez une version admissible avec [`vix update`](/docs/toolchain/commands/update/) et consultez la [politique du cycle de vie du Registre](/docs/toolchain/registry/). Un paquet en cache ou un fichier de verrouillage ne prévaut pas sur une révocation déjà connue du client.

Les arguments invalides, les erreurs de projet ou de cible, les échecs de construction et les échecs du processus enfant ont des causes distinctes. La boucle native attend une autre modification pertinente après un échec de construction ou d'exécution. Elle ne peut garantir un instantané cohérent de plusieurs fichiers pendant leur enregistrement par un éditeur, ni imposer un nettoyage ordonné au processus enfant. SIGINT et SIGTERM arrêtent la voie de surveillance POSIX examinée. Les descripteurs de surveillance, l'état de construction et les processus enfants consomment des ressources.

## Code source

- [DevCommand.cpp: interface de la commande](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/DevCommand.cpp)
- [RunCommand.cpp: surveillance native, options et exécution du processus enfant](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/RunCommand.cpp)
- [NativeDevelopmentRuntime.cpp: construction native](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeDevelopmentRuntime.cpp)

## Documentation associée

- [`vix build`](/docs/toolchain/commands/build/)
- [`vix run`](/docs/toolchain/commands/run/)
- [`vix test`](/docs/toolchain/commands/test/)
- [`vix.toml`](/docs/toolchain/manifests/vix-toml/)
- [Diagnostics](/docs/diagnostics/)
- [Entrées et sorties de Standard](/docs/standard/input-output/)
