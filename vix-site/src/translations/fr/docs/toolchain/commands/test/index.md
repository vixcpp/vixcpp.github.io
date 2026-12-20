# `vix test`

`vix test [filter] [options]` construit et exécute les tests inscrits par un projet. Dans un projet natif, les entrées `[[tests]]` de `vix.toml` désignent des cibles exécutables ; Vix construit les cibles sélectionnées, lance leurs artefacts depuis la racine du projet et rapporte le résultat observé de chaque processus. La commande ne définit pas de framework d'assertions C++ : un exécutable de test réussit en renvoyant 0. Le filtre facultatif est une sous-chaîne littérale, sensible à la casse, du nom du test inscrit.

La source du CLI examinée correspond à la révision `076a8be52e91219d7ed5425770acf73f28750440` de Vix `3.0.0-dev`. Les sessions locales ont utilisé l'installation distincte `vix 3.0.0-dev.127227c` sur Linux x86-64.

## Aide de la commande

`vix help test` et `vix test --help` affichent :

```text
Usage:
  vix test [filter] [options]

Run project tests, optionally matching a test-name filter.

Arguments:
  [filter]                  Literal, case-sensitive test-name substring

Options:
  -d, --dir <path>          Project root
  --list                    List tests without running them
  -w, --watch               Run tests again when project files change
  --fail-fast               Stop after the first failure
  --verbose                 Show additional output
  -q, --quiet               Reduce command output

Diagnostics:
  Recommended diagnostics are enabled by default for native development tests.
  --san                     ASan + UBSan
  --asan                    Detect memory-safety errors
  --ubsan                   Detect undefined behavior
  --tsan                    Detect data races
  --diagnostics=off         Disable automatic diagnostics

Advanced:
  --ctest <args...>         Forward remaining arguments to CTest (external CMake only)
  -h, --help                Show this help

Examples:
  vix test
  vix test --list
  vix test network -d examples/project
  vix test --ctest -L integration
```

L'aide de la source examinée ajoute une ligne sur les restrictions des assainisseurs sous Windows, absente de l'aide du CLI installé. Les exemples locaux ne valident pas le comportement sous Windows.

## Inscrire et lancer des tests natifs

Ce projet possède deux cibles exécutables et deux tests inscrits. Les projets natifs utilisent le moteur de construction Vix ; ces cibles n'exigent ni CMake ni Ninja. Le compilateur C++ installé et le SDK Vix restent nécessaires.

**vix.toml**

```toml
format = 1
[project]
name = "test-guide"

[[targets]]
name = "passing"
kind = "executable"
sources = ["passing.cpp"]

[[targets]]
name = "failing"
kind = "executable"
sources = ["failing.cpp"]

[[tests]]
name = "passing.case"
target = "passing"

[[tests]]
name = "failing.case"
target = "failing"
```

**passing.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
    return vix::print("pass output") ? 0 : 1;
}
```

**failing.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
    vix::print("failure output");
    return 3;
}
```

L'énumération lit les inscriptions sans lancer les programmes. La sortie terminal observée était :

```console
$ vix test --list
passing.case
failing.case
```

Sélectionnez un test par une sous-chaîne littérale de son nom. La sortie stdout d'un test réussi est normalement masquée ; `--verbose` peut révéler ses détails. Voici la sortie stdout capturée, la progression de la construction figurant sur stderr :

```console
$ vix test passing --diagnostics=off
Testing test-guide
    passing.case ... ok
Finished 1 passed, 0 failed
```

Un code de sortie non nul fait échouer le test inscrit. La sortie stdout capturée du processus en échec est affichée une seule fois. Cette commande s'est terminée avec le code 1 :

```console
$ vix test failing --diagnostics=off
Testing test-guide
    failing.case ... FAILED (exit 3)
failure output
Finished 0 passed, 1 failed
```

L'exécution de tous les tests du projet a renvoyé 1 :

```console
$ vix test --diagnostics=off
Testing test-guide
    passing.case ... ok
    failing.case ... FAILED (exit 3)
failure output
Finished 1 passed, 1 failed
```

L'implémentation construit chaque cible sélectionnée une seule fois, puis planifie l'exécution des tests. Sans `--fail-fast`, les tests natifs indépendants peuvent s'exécuter en parallèle ; leur sortie est rapportée dans l'ordre d'inscription après observation. `--fail-fast` limite l'exécution à un seul travail et arrête la planification après un échec. Il n'existe pas d'option publique `-j` pour `vix test` natif. Les tests inscrits s'exécutent depuis la racine du projet, y compris lorsque `--dir` a sélectionné cette racine depuis un autre emplacement. L'interface publique ne transmet pas d'arguments arbitraires ni de modifications de l'environnement à chaque test ; exprimez le comportement nécessaire dans l'exécutable de test ou la configuration du projet.

## Sélections vides et échec de construction

Dans le même projet, un filtre sans correspondance a renvoyé 0 et affiché :

```console
$ vix test absent --diagnostics=off
No tests matched the selected filter.
```

La suppression des deux entrées `[[tests]]` en conservant une cible valide a renvoyé 0 :

```console
$ vix test --diagnostics=off
No tests registered.
```

Aucune de ces sorties ne prétend qu'un test a réussi. Pour produire un échec de compilation, le remplacement de `failing.cpp` par cette source formatée :

```cpp
#include "absent.hpp"

int main()
{
    return 0;
}
```

a produit le code de sortie 2 et la sortie stderr capturée ci-dessous. L'emplacement désigne la ligne 1 du fichier affiché :

```console
$ vix test failing --diagnostics=off
Compiling failing 0.01s
error[C1001]: absent.hpp: No such file or directory
  --> failing.cpp:1:10
  |
1 | #include "absent.hpp"
  |          ^~~~~~~~~~~~
  = help: Check the reported header path and configured include directories.
```

L'échec du compilateur est [`error[C1001]`](/docs/diagnostics/C1001/). Aucun exécutable de test n'a été lancé dans ce cas. Une option publique inconnue, telle que `--jobs`, a renvoyé 2 avec [`error[A0000]`](/docs/diagnostics/A0000/) ; c'est une erreur d'argument, pas un test échoué. Un code de sortie non nul d'un test ne prouve pas à lui seul un problème détecté par assainisseur ni un défaut de Vix.

Un test contrôlé distinct a appelé `std::abort()`. Il s'agit d'un exemple volontaire d'échec à l'exécution :

**vix.toml**

```toml
format = 1
[project]
name = "runtime-guide"
[[targets]]
name = "check"
kind = "executable"
sources = ["main.cpp"]
[[tests]]
name = "aborts"
target = "check"
```

**main.cpp**

```cpp
#include <cstdlib>

int main()
{
    std::abort();
}
```

La sortie stdout capturée était :

```console
$ vix test --diagnostics=off
Testing runtime-guide
    aborts ... FAILED (signal 6)
Finished 0 passed, 1 failed
```

La commande a renvoyé 1. Le signal observé indique une terminaison anormale sur l'hôte Linux testé ; il diffère du simple échec `return 3` présenté plus haut. Le résumé des tests natifs n'a pas attribué d'identifiant diagnostique spécialisé à ce cas.

## Surveillance et CMake externe

`-w` ou `--watch` lance d'abord les tests sélectionnés, puis les relance après une modification pertinente d'une source, d'un en-tête, d'un manifeste, du verrou ou de la configuration CMake. La surveillance ignore les sorties de construction, les répertoires de gestion de versions et les autres racines exclues. Ctrl+C l'arrête ; le résultat du dernier test détermine le code de sortie de la boucle de surveillance examinée. Un événement du système de fichiers peut arriver pendant l'écriture d'une autre modification ; la surveillance ne promet donc pas un instantané cohérent de plusieurs fichiers.

Dans un autre projet natif, ce test inscrit renvoyait initialement 0 :

**vix.toml**

```toml
format = 1
[project]
name = "watch-guide"
[[targets]]
name = "check"
kind = "executable"
sources = ["main.cpp"]
[[tests]]
name = "check"
target = "check"
```

**main.cpp : état initial**

```cpp
int main()
{
    return 0;
}
```

Après le premier résumé, `return 0;` a été remplacé par `return 1;` et enregistré. SIGINT a arrêté la surveillance. La sortie stdout capturée était :

```console
$ vix test --watch --diagnostics=off
Watching test inputs. Press Ctrl+C to stop.
Testing watch-guide
    check ... ok
Finished 1 passed, 0 failed
Re-running tests
Testing watch-guide
    check ... FAILED (exit 1)
Finished 0 passed, 1 failed

Stopped test watch mode.
```

Cette session s'est terminée avec le code 1, conformément au résultat du dernier test. La progression de la compilation et des tests figurait sur stderr. La modification de source affichée n'a été faite qu'après le premier résumé ; cette observation n'implique aucune latence fixe de reconstruction.

Pour un projet CMake externe, Vix configure et construit par sa voie de compatibilité CMake, puis exécute les tests inscrits auprès de CTest. Cette voie exige CMake, un générateur, le compilateur et les dépendances du projet. Dans un petit projet CMake local comportant `enable_testing()` et un `add_test`, `vix test --quiet` a renvoyé 0 et indiqué `100% tests passed, 0 tests failed out of 1`. `vix test --ctest -N` a affiché `Test #1: simple` sans l'exécuter. Le groupe terminal `--ctest` transmet les arguments suivants à CTest ; il ne peut pas être combiné avec le filtre Vix, `--list`, `--watch`, `--fail-fast` ou les demandes de modes diagnostiques. Il est refusé pour les projets natifs. Un répertoire contenant à la fois `vix.toml` et `CMakeLists.txt` est refusé comme ambigu.

Le projet externe utilisait la configuration et la source complètes suivantes :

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

Il ne déclare aucune dépendance au SDK Vix ; cette source externe utilise donc la bibliothèque C++ pour la sortie.

L'exécution CMake externe a renvoyé zéro et rapporté un test CTest réussi. `vix test --ctest -N` a énuméré ce test sans l'exécuter. La voie CMake rapporte la sortie et le code de sortie de CTest, tandis que `[[tests]]` natif produit le résumé Vix présenté précédemment. Les noms des répertoires de construction générés ne sont pas des chemins publics d'artefacts.

## Bibliothèques de test et contrat de l'exécutable

Une entrée native `[[tests]]` nomme une cible exécutable. Vix la construit, la lance depuis la racine du projet, capture sa sortie et considère le code de sortie 0 comme une réussite. Les assertions et les cas individuels appartiennent au programme de test C++ ou à la bibliothèque qu'il choisit. Vix rapporte **un exécutable inscrit**, même si GoogleTest, Catch2 ou doctest annonce plusieurs cas en son sein. Le filtre positionnel de la commande native sélectionne les noms inscrits auprès de Vix, pas les cas individuels du framework ; il ne transmet pas les options de filtrage du framework. Lancez directement l'exécutable construit si vous avez besoin de l'interface de commande propre à sa bibliothèque.

Les exemples suivants utilisent le même petit en-tête. Chaque source de framework a été testée avec la valeur attendue `5`, puis avec la valeur volontairement incorrecte `6`. Les sources des bibliothèques originales ont été placées sous `vendor/` dans chaque projet isolé ; elles ne font pas partie de Vix Standard et ne sont pas des paquets inventés du Registre.

**math.hpp**

```cpp
#pragma once

inline int add(int a, int b)
{
    return a + b;
}
```

### Sans bibliothèque de test

**test_math.cpp**

```cpp
#include "math.hpp"

int main()
{
    if (add(2, 3) != 5)
    {
        return 1;
    }

    return 0;
}
```

**vix.toml**

```toml
format = 1

[project]
name = "framework-check"
cxx-standard = "c++20"

[[targets]]
name = "math_test"
kind = "executable"
sources = ["test_math.cpp"]

[[tests]]
name = "math.addition"
target = "math_test"
```

```console
$ vix test --diagnostics=off
Testing framework-check
    math.addition ... ok
Finished 1 passed, 0 failed
```

En remplaçant `5` par `6` dans la condition, on a obtenu `math.addition ... FAILED (exit 1)` et `Finished 0 passed, 1 failed`. Le code de sortie du processus suffit pour ce modèle. L'`assert` du C++ standard peut aussi terminer un test échoué dans une construction de développement, mais il est désactivé si `NDEBUG` est défini ; une vérification explicite avec un retour non nul reste active dans cette configuration.

### GoogleTest

L'exemple vérifié utilisait [GoogleTest 1.14.0](https://github.com/google/googletest/tree/v1.14.0), dont l'arborescence source `googletest/` d'origine a été copiée sous `vendor/googletest/`. Vix a compilé `gtest-all.cc` et `gtest_main.cc` comme sources du projet. Le second fournit `main()` ; le fichier de test ne définit pas un autre point d'entrée.

**test_math.cpp**

```cpp
#include "math.hpp"
#include <gtest/gtest.h>

TEST(Math, Addition)
{
    EXPECT_EQ(5, add(2, 3));
}
```

**vix.toml**

```toml
format = 1

[project]
name = "framework-check"
cxx-standard = "c++20"

[[targets]]
name = "math_test"
kind = "executable"
sources = [
    "test_math.cpp",
    "vendor/googletest/src/gtest-all.cc",
    "vendor/googletest/src/gtest_main.cc",
]

[targets.includes]
private = ["vendor/googletest/include", "vendor/googletest"]

[[tests]]
name = "math.addition"
target = "math_test"
```

```console
$ vix test --diagnostics=off
Testing framework-check
    math.addition ... ok
Finished 1 passed, 0 failed
```

Remplacer `EXPECT_EQ(5, ...)` par `EXPECT_EQ(6, ...)` a fait signaler l'échec de `Math.Addition` par GoogleTest. Vix a ensuite indiqué `math.addition ... FAILED (exit 1)` et renvoyé 1. Les noms de cas et les détails des assertions de GoogleTest figuraient dans la sortie capturée de l'exécutable échoué ; Vix n'a pas inscrit `Math.Addition` comme second test. Cette intégration compile les sources originales incluses dans le projet en tant que cible native ; elle ne prétend pas que Vix utilise directement la cible CMake de GoogleTest ou un paquet du Registre.

### Catch2

L'exemple vérifié de [Catch2 v3.4.0](https://github.com/catchorg/Catch2/tree/v3.4.0) utilisait ses fichiers d'origine `extras/catch_amalgamated.hpp` et `extras/catch_amalgamated.cpp` sous `vendor/`. La source agrégée fournit `main()` par défaut. N'ajoutez pas d'autre `main()`, sauf si vous construisez avec la configuration de point d'entrée personnalisé de Catch2.

**test_math.cpp**

```cpp
#include "math.hpp"
#include "catch_amalgamated.hpp"

TEST_CASE("addition")
{
    REQUIRE(add(2, 3) == 5);
}
```

**vix.toml**

```toml
format = 1

[project]
name = "framework-check"
cxx-standard = "c++20"

[[targets]]
name = "math_test"
kind = "executable"
sources = ["test_math.cpp", "vendor/catch_amalgamated.cpp"]

[targets.includes]
private = ["vendor"]

[[tests]]
name = "math.addition"
target = "math_test"
```

```console
$ vix test --diagnostics=off
Testing framework-check
    math.addition ... ok
Finished 1 passed, 0 failed
```

Avec `REQUIRE(add(2, 3) == 6)`, Catch2 a signalé une assertion échouée et l'exécutable a renvoyé 1 ; Vix a rapporté un test inscrit échoué. La graine aléatoire et les coordonnées de source de la bibliothèque varient entre exécutions ; elles ne font pas partie du contrat de résultat de Vix.

### doctest

L'exemple vérifié de [doctest 2.4.12](https://github.com/doctest/doctest/tree/v2.4.12) plaçait son unique fichier d'origine `doctest.h` sous `vendor/`. `DOCTEST_CONFIG_IMPLEMENT_WITH_MAIN` fournit le point d'entrée dans cette unité de traduction.

**test_math.cpp**

```cpp
#define DOCTEST_CONFIG_IMPLEMENT_WITH_MAIN
#include "doctest.h"
#include "math.hpp"

TEST_CASE("addition")
{
    CHECK(add(2, 3) == 5);
}
```

**vix.toml**

```toml
format = 1

[project]
name = "framework-check"
cxx-standard = "c++20"

[[targets]]
name = "math_test"
kind = "executable"
sources = ["test_math.cpp"]

[targets.includes]
private = ["vendor"]

[[tests]]
name = "math.addition"
target = "math_test"
```

```console
$ vix test --diagnostics=off
Testing framework-check
    math.addition ... ok
Finished 1 passed, 0 failed
```

Avec la valeur attendue remplacée par `6`, doctest a affiché le résumé de son cas et de son assertion échoués ; l'exécutable a renvoyé 1 et Vix a rapporté un test inscrit échoué. Aucune option doctest ni API d'assertion Vix particulière n'était nécessaire.

### Boost.Test

Le point d'entrée fourni par l'en-tête `<boost/test/included/unit_test.hpp>` des en-têtes Boost installés a également été testé avec une cible native :

**test_math.cpp**

```cpp
#define BOOST_TEST_MODULE Addition
#include <boost/test/included/unit_test.hpp>
#include "math.hpp"

BOOST_AUTO_TEST_CASE(addition)
{
    BOOST_TEST(add(2, 3) == 5);
}
```

**vix.toml**

```toml
format = 1

[project]
name = "framework-check"
cxx-standard = "c++20"

[[targets]]
name = "math_test"
kind = "executable"
sources = ["test_math.cpp"]

[[tests]]
name = "math.addition"
target = "math_test"
```

```console
$ vix test --diagnostics=off
Testing framework-check
    math.addition ... ok
Finished 1 passed, 0 failed
```

Changer la valeur attendue en `6` a fait renvoyer 201 par Boost.Test et rapporter `math.addition ... FAILED (exit 201)` par Vix. Cette forme exige que les en-têtes Boost soient accessibles au compilateur C++. La commande n'acquiert pas Boost automatiquement. Pour un projet portable, fournissez cette dépendance par un paquet pris en charge ou un chemin d'inclusion de code fourni avec le projet, puis déclarez son utilisation dans `vix.toml`.

### Modèles d'intégration

| Code de test | Dépendance et point d'entrée | Inscription auprès de Vix | Granularité du résultat observé |
| --- | --- | --- | --- |
| C++ ordinaire | Aucune bibliothèque de test ; `main()` explicite | `[[tests]]` nomme son exécutable | Un code de sortie de processus |
| GoogleTest 1.14.0 | Source d'origine fournie avec le projet et `gtest_main.cc` | Même modèle de cible native | Un résultat Vix ; GoogleTest rapporte ses cas |
| Catch2 v3.4.0 | Source agrégée fournie avec le projet et contenant `main()` | Même modèle de cible native | Un résultat Vix ; Catch2 rapporte ses cas |
| doctest 2.4.12 | En-tête fourni avec le projet et macro d'implémentation | Même modèle de cible native | Un résultat Vix ; doctest rapporte ses cas |
| Boost.Test | En-têtes installés avec point d'entrée inclus | Même modèle de cible native | Un résultat Vix ; Boost.Test rapporte ses cas |
| CMake externe et CTest | Projet CMake existant inscrivant `add_test()` | CTest, pas `[[tests]]` natif | Tests et résultats propres à CTest |

Les tests natifs peuvent utiliser l'instrumentation diagnostique de Vix. La compatibilité de la construction et de l'exécution d'une bibliothèque tierce avec un assainisseur sélectionné relève de la chaîne d'outils et de cette bibliothèque. Le groupe d'arguments `--ctest` n'appartient qu'à la voie CMake externe ; il ne transmet pas les options GoogleTest, Catch2 ou doctest aux exécutables de tests natifs.

## Options publiques

| Option | Effet |
|---|---|
| [`[filter]`](#test-selection) | Sélectionner les noms contenant une sous-chaîne littérale. |
| [`-d, --dir <path>`](#project-selection) | Sélectionner la racine du projet. |
| [`--list`](#test-selection) | Afficher les noms sans exécuter les tests. |
| [`-w, --watch`](#watch-mode-and-external-cmake) | Relancer après les modifications pertinentes. |
| [`--fail-fast`](#failure-control) | S'arrêter après le premier test natif échoué. |
| [`--verbose`, `-q, --quiet`](#output-control) | Modifier la présentation de la chaîne d'outils. |
| [`--san, --asan, --ubsan, --tsan`](#diagnostic-modes) | Sélectionner l'instrumentation. |
| [`--diagnostics=off`](#diagnostic-modes) | Désactiver les diagnostics automatiques. |
| [`--ctest <args...>`](#watch-mode-and-external-cmake) | Transmettre les arguments à CTest externe. |
| [`-h, --help`](#command-help) | Afficher l'aide de la commande. |

### Sélection des tests

Un seul filtre positionnel est accepté. Il s'agit d'une sous-chaîne littérale du nom du test inscrit, sensible à la casse, pas d'une expression régulière. `--list` affiche les noms sélectionnés sans construire ni lancer leurs cibles. Une sélection sans correspondance réussit, mais affiche un message distinct lorsque l'exécution était demandée.

### Sélection du projet

`-d path`, `--dir path` et `--dir=path` sélectionnent la racine du projet. Une valeur absente est une erreur d'argument. L'autorité du projet provient soit de `vix.toml`, soit d'un `CMakeLists.txt` externe.

### Contrôle des échecs

`--fail-fast` s'arrête après le premier échec et n'utilise qu'un seul travail de test. Sans cette option, Vix tente tous les tests sélectionnés, sauf si la construction ou l'orchestration échoue. Cela agit sur la planification de l'exécution, pas sur le critère de réussite de chaque test.

### Contrôle de la sortie

`--verbose` affiche davantage d'éléments sur la construction et les tests. `--quiet` ou `-q` réduit la progression et les résumés de Vix, sans transformer un test échoué en réussite. Ces options ne peuvent pas être combinées. La sortie d'un test échoué reste disponible pour le diagnostic.

### Modes diagnostiques

Les tests natifs de développement utilisent l'instrumentation recommandée par défaut. `--san`, `--asan`, `--ubsan` et `--tsan` sélectionnent des modes explicites ; `--diagnostics=off` désactive la sélection automatique. Les demandes s'excluent mutuellement. Les assainisseurs automatiques sont désactivés sous Windows, tandis que les modes explicites nécessitent une chaîne d'outils GCC ou Clang adaptée. Les modes diagnostiques gérés par Vix ne sont pas disponibles pour des projets CMake externes arbitraires ; configurez ces projets eux-mêmes.

## Code de sortie et limites

Les tests natifs construisent leurs cibles inscrites avant l'exécution. Si un paquet verrouillé est refusé pendant la préparation, aucun exécutable de test n'est lancé ; c'est un échec de préparation ou de construction, pas une assertion échouée. La même [politique de révocation du Registre](/docs/toolchain/registry/) authentifiée s'applique aux dépendances des tests natifs qu'à [`vix build`](/docs/toolchain/commands/build/). Un objet en cache ou un verrou existant ne prévaut pas sur une révocation connue. Les projets CMake externes suivent leurs propres règles d'acquisition des dépendances.

L'exécution native des tests renvoie 0 si les tests sélectionnés réussissent, 1 si au moins un test observé échoue, 2 pour une erreur d'argument, de configuration, de compilation ou d'orchestration, et 130 en cas d'annulation par l'utilisateur dans la voie examinée. Un programme de test qui renvoie 130 reste un test échoué, pas une preuve d'annulation. La sortie des tests peut être conservée en mémoire pour être présentée ; une sortie très volumineuse ou une observation incomplète peut provoquer un échec d'orchestration. L'ordre et le parallélisme dépendent de l'implémentation et de l'environnement. Un processus expiré ou en échec sous assainisseur est évalué selon sa fin et son code de sortie observés ; `vix test` ne déduit pas la cause profonde exacte d'un code non nul.

## Code source

- [TestsCommand.cpp: répartition, rapports, mode de surveillance et passerelle CTest](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/TestsCommand.cpp)
- [TestsFlow.cpp: analyse des options et filtres publics](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/tests/TestsFlow.cpp)
- [NativeDevelopmentRuntime.cpp: construction et exécution natives des tests](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeDevelopmentRuntime.cpp)

## Documentation associée

- [`vix build`](/docs/toolchain/commands/build/)
- [`vix dev`](/docs/toolchain/commands/dev/)
- [`vix.toml`](/docs/toolchain/manifests/vix-toml/)
- [Diagnostics](/docs/diagnostics/)
- [Entrées et sorties de Standard](/docs/standard/input-output/)
