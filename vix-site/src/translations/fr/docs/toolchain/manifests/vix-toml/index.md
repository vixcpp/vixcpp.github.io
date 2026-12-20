# `vix.toml`

`vix.toml` décrit un projet Vix natif. Il déclare les cibles nommées, leurs fichiers sources et exigences d'utilisation, les éventuelles dépendances racines et les inscriptions de tests. Le fichier de format 1 est déclaratif : il n'exécute aucune commande de construction. L'analyseur refuse les clés inconnues, les types TOML incorrects, les versions de format non prises en charge et les relations invalides. Un projet sans dépendance de paquet n'a besoin que de ce fichier et de ses sources.

Le dépôt Vix examiné correspond à `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`, y compris la source CLI [`076a8be52e91219d7ed5425770acf73f28750440`](https://github.com/vixcpp/cli/tree/076a8be52e91219d7ed5425770acf73f28750440). Les exemples ont été exécutés séparément avec `vix 3.0.0-dev.127227c` installé sous Linux x86-64. Les deux révisions ne sont pas présumées identiques. Les observations ci-dessous sur le moteur natif et les artefacts concernent cet hôte testé ; les autres systèmes cibles nécessitent leur propre chaîne d'outils et validation.

## Vue d'ensemble du schéma

| Table ou champ | Rôle |
| --- | --- |
| [`format`](#field-format) | Entier `1` obligatoire sélectionnant cette grammaire. |
| [`[project]`](#field-project) | [`name`](#field-project-name) du projet obligatoire et [`cxx-standard`](#field-project-cxx-standard) facultatif. |
| [`[[targets]]`](#field-targets) | Tableau obligatoire de cibles nommées exécutables, statiques, partagées ou d'interface ; `targets = []` est analysé mais ne peut pas être construit. |
| [`targets.sources`](#field-targets-sources) | Unités de traduction explicites des cibles compilées. |
| [`targets.includes`](#field-targets-includes), [`targets.definitions`](#field-targets-definitions), [`targets.uses`](#field-targets-uses) | Racines d'inclusion, définitions du préprocesseur et relations vers les cibles du projet, regroupées selon la visibilité. |
| [`targets.sdk`](#field-targets-sdk) | Exigences explicites des composants SDK installés. |
| [`[[packages]]`](#field-packages) et [`[[targets.package-uses]]`](#field-targets-package-uses) | Dépendances racines de paquets et utilisation de leurs cibles exportées par les cibles du projet. |
| [`[[tests]]`](#field-tests) | Noms des cibles exécutables lancées par `vix test`. |

La racine n'accepte que `format`, `project`, `packages`, `targets` et `tests`. Les noms des tables et des champs sont littéraux et sensibles à la casse. Les champs `package-uses`, `includes`, `uses`, `definitions` et `sdk` d'une cible appartiennent à l'entrée `[[targets]]` immédiatement précédente ; la position des tables TOML change leur propriétaire.

## Identité et découverte du projet

`vix.toml` est un fichier ordinaire à la racine du projet. Vix cherche un manifeste natif ou `CMakeLists.txt` depuis le répertoire d'appel puis dans ses parents. Il s'arrête au premier répertoire contenant l'un des deux ; leur présence simultanée constitue une erreur d'autorité de projet ambiguë. `-d`/`--dir` sur les commandes concernées sélectionne un répertoire de départ pour la découverte. Un manifeste imbriqué constitue un projet indépendant lorsque l'appel part de son propre répertoire ; il n'est pas automatiquement intégré à son projet parent.

[`[project].name`](#field-project-name) est une chaîne obligatoire non vide. Elle identifie le projet sans créer implicitement de cible ni choisir le nom du fichier de sortie. La table `[project]` du format 1 n'a aucun champ de version. Les noms des cibles sont indépendants et doivent être uniques. [`vix new`](/docs/toolchain/commands/new/) crée une cible exécutable nommée ; [`vix init`](/docs/toolchain/commands/init/) commence avec `targets = []` et laisse les sources existantes intactes.

Les chemins de `sources` et `includes` sont résolus depuis la racine du projet, même si une commande est lancée depuis un sous-répertoire. Ils doivent être relatifs et rester à l'intérieur de cette racine après normalisation et résolution des liens symboliques. Les chemins absolus, ceux qui sortent du projet et les barres obliques inverses sont refusés par le validateur natif. Une source déclarée doit exister comme fichier ordinaire lorsque la construction en a besoin. Une racine d'inclusion existante doit être un répertoire. Aucune organisation particulière en `src/`, `include/` ou `tests/` n'est exigée.

## Exécutable minimal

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

**src/main.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
    vix::print("Hello, Vix!");
    return 0;
}
```

**Terminal**

```console
$ vix build --quiet
$ vix run --quiet --diagnostics=off
Hello, Vix!
```

Le manifeste nomme une cible exécutable compilée et son unité de traduction. Sur l'hôte testé, `vix build` plaçait l'exécutable et les objets sous `.vix/build/<context>/backend/`. Ce répertoire constitue l'état de construction ; `<context>` dépend de la configuration et de la chaîne d'outils. `vix run` sélectionne l'unique exécutable, construit si nécessaire et l'exécute. Pour un fichier source sans projet, utilisez plutôt [`vix main.cpp`](/docs/toolchain/commands/run/#run-one-source-file).

## Sources et racines d'inclusion

Une cible compilée doit énumérer au moins une chaîne source. Le moteur natif compile chaque unité de traduction C++ déclarée ; il ne parcourt pas les répertoires récursivement, ne développe pas les motifs globaux et ne compile pas un en-tête simplement ajouté à la liste des sources. Le répertoire d'une source est accessible pour les inclusions entre guillemets. Utilisez [`[targets.includes]`](#field-targets-includes) pour d'autres racines d'inclusion. Le planificateur Linux natif testé refuse les sources `.c` ; un chemin source que l'analyseur accepte ne prouve pas que le compilateur choisi pourra construire son langage.

L'[exemple à deux unités](/docs/toolchain/manifests/#add-a-compilation-unit) fournit des fichiers sources complets. Son manifeste est :

```toml
format = 1

[project]
name = "units"

[[targets]]
name = "units"
kind = "executable"
sources = ["src/main.cpp", "src/message.cpp"]
```

**Terminal** (avec les fichiers présentés dans l'exemple lié) :

```console
$ vix build --quiet
$ vix run --quiet --diagnostics=off
Two files
```

Déplacer un en-tête public dans `include/` change les règles de recherche, pas le nombre d'unités de traduction. L'exemple de bibliothèque ci-dessous déclare explicitement cette racine d'inclusion.

## Cibles et visibilité des utilisations

[`kind`](#field-targets-kind) accepte `executable`, `static`, `shared` ou `interface`. Une cible compilée nécessite `sources` ; une cible d'interface ne peut pas contenir de sources compilées. `vix build` peut sélectionner une cible nommée et ses dépendances ; `vix run` a besoin d'un exécutable. Une inscription dans `[[tests]]` désigne également un exécutable. Un même projet peut contenir plusieurs cibles.

| Visibilité | Effet sur la cible qui déclare | Effet sur les utilisateurs par `uses` |
| --- | --- | --- |
| `private` | S'applique à cette cible. | Ne se transmet pas comme exigence d'utilisation. |
| `public` | S'applique à cette cible. | Se transmet aux utilisateurs. |
| `interface` | Décrit les utilisateurs. | Se transmet sans s'appliquer à la compilation de cette cible. |

Les exécutables n'acceptent que les entrées `private` pour les inclusions, définitions, utilisations de cibles et utilisations de paquets. Les cibles d'interface acceptent les entrées `interface` de ces groupes. Les bibliothèques statiques et partagées acceptent les trois visibilités. `[targets.sdk]` ne possède que des tableaux `private` et `public` ; une cible d'interface utilise `public` pour l'exigence SDK destinée à ses utilisateurs. Une visibilité invalide est une erreur de validation. Une relation `uses` doit nommer une cible existante, ne peut pas désigner sa propre cible et ne peut pas former de cycle.

Le tableau de visibilité précédent comporte une limite d'implémentation : le planificateur Linux natif testé a transmis un groupe d'inclusions `interface` à la compilation de la **bibliothèque compilée qui le déclare**, ainsi qu'à ses utilisateurs. L'inspection de la source montre la même agrégation pour les définitions et les utilisations directes des cibles. Utilisez `private` pour les exigences propres à l'implémentation et ne présumez pas qu'un groupe `interface` sera exclu de la cible compilée qui le déclare. Le comportement des inclusions a été confirmé par la compilation d'une bibliothèque dont la source ne pouvait trouver un en-tête que grâce à son groupe d'inclusions `interface`.

### Bibliothèque statique et exécutable

```text
library/
├── vix.toml
├── include/
│   └── math.hpp
└── src/
    ├── main.cpp
    └── math.cpp
```

**vix.toml**

```toml
format = 1

[project]
name = "library"

[[targets]]
name = "math"
kind = "static"
sources = ["src/math.cpp"]

[targets.includes]
public = ["include"]

[[targets]]
name = "app"
kind = "executable"
sources = ["src/main.cpp"]

[targets.uses]
private = ["math"]
```

**include/math.hpp**

```cpp
#pragma once

int add(int a, int b);
```

**src/math.cpp**

```cpp
#include "math.hpp"

int add(int a, int b)
{
    return a + b;
}
```

**src/main.cpp**

```cpp
#include "math.hpp"

#include <vix/Print.hpp>

int main()
{
    vix::print(add(2, 3));
    return 0;
}
```

**Terminal**

```console
$ vix build --quiet
$ vix run app --quiet --diagnostics=off
5
```

Le moteur natif a produit `libmath.a` et `app` sous `.vix/build/<context>/backend/`. La racine d'inclusion publique de la bibliothèque atteint `app` par sa relation `uses` privée. Cette relation est privée à `app`, car aucune autre cible ne doit hériter de son exigence de bibliothèque. Une archive statique contient les objets compilés ; ses utilisateurs finaux ont toujours besoin de ses exigences d'édition de liens.

### Bibliothèque partagée

Les mêmes fichiers sources et en-tête ont aussi construit une bibliothèque partagée lorsque la cible `math` utilisait `kind = "shared"` ; voici le manifeste complet pour ce cas :

```toml
format = 1

[project]
name = "shared"

[[targets]]
name = "math"
kind = "shared"
sources = ["src/math.cpp"]

[targets.includes]
public = ["include"]

[[targets]]
name = "app"
kind = "executable"
sources = ["src/main.cpp"]

[targets.uses]
private = ["math"]
```

**Terminal** (avec les fichiers C++ complets ci-dessus) :

```console
$ vix build --quiet
$ vix run app --quiet --diagnostics=off
5
```

L'artefact Linux observé était `libmath.so` à côté de `app` dans le répertoire du moteur. Le planificateur natif ajoute une recherche relative à l'exécution pour les bibliothèques partagées adjacentes. Distribuer `app` seul ne garantit pas que le chargeur trouvera `libmath.so` ; incluez les bibliothèques d'exécution nécessaires et testez l'organisation obtenue sur la plateforme de destination.

### Bibliothèque d'interface

Une cible d'interface porte des en-têtes et des exigences d'utilisation sans produire de bibliothèque compilée. Dans ce projet, `include/math.hpp` contient une fonction en ligne et `src/main.cpp` est le même utilisateur présenté plus haut.

**include/math.hpp**

```cpp
#pragma once

inline int add(int a, int b)
{
    return a + b;
}
```

**vix.toml**

```toml
format = 1

[project]
name = "interface"

[[targets]]
name = "math"
kind = "interface"

[targets.includes]
interface = ["include"]

[[targets]]
name = "app"
kind = "executable"
sources = ["src/main.cpp"]

[targets.uses]
private = ["math"]
```

**Terminal** (avec le `src/main.cpp` de la bibliothèque statique) :

```console
$ vix build --quiet
$ vix run app --quiet --diagnostics=off
5
```

Seul `app` a été émis comme artefact de cible ; aucun binaire `libmath` n'a été créé. La cible modélise la réutilisation d'en-têtes, pas un autre langage de compilation.

## Définitions, mode du langage et exigences du SDK

[`[project].cxx-standard`](#field-project-cxx-standard) peut valoir `c++20` ou `c++23`. En l'absence de réglage, le planificateur natif testé choisit C++20. [`targets.cxx-standard`](#field-targets-cxx-standard) remplace cette valeur pour la cible. [`[targets.definitions]`](#field-targets-definitions) reçoit des chaînes logiques `NAME` ou `NAME=value` sans `-D` ni `/D`. Les noms doivent être des identifiants de macros C++ valides. Des déclarations de composants SDK en double ou incompatibles échouent à la validation. Dans le CLI examiné, les noms de composants SDK pris en charge sont `Standard`, `Files`, `Process`, `Network`, `Concurrency`, `TLS`, `HTTP` et `HTTPS` ; leur disponibilité et leurs dépendances dépendent toujours du SDK installé.

### Mode du langage et définitions

**vix.toml**

```toml
format = 1

[project]
name = "config"
cxx-standard = "c++20"

[[targets]]
name = "config"
kind = "executable"
sources = ["src/main.cpp"]
cxx-standard = "c++23"

[targets.definitions]
private = ["GREETING=1"]
```

**src/main.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
#if GREETING == 1
    vix::print("Configured");
#endif
    return 0;
}
```

**Terminal**

```console
$ vix build --quiet --release
$ vix run --quiet --release --diagnostics=off
Configured
```

Le planificateur testé a transmis `-std=c++23` et la définition au compilateur pour cette cible. Dans ce moteur Linux, la compilation de développement utilise `-g` et celle de publication `-O3`. Une option de publication sélectionne un contexte de construction, pas une table `[profile]` du manifeste. Build et Run choisissent leurs propres diagnostics par défaut et modes d'assainisseur explicites ; consultez les références de ces commandes. Le planificateur natif ne modélise pas les effets des variables d'environnement arbitraires `CXXFLAGS` ou `CPPFLAGS` et refuse les valeurs non vides.

## Tests et cibles multiples

`[[tests]]` donne un nom de test et celui d'une cible exécutable déclarée. Cette table ne crée ni second système de découverte des sources ni API d'assertions. Un exécutable peut contenir des vérifications C++ ordinaires ou des cas GoogleTest, Catch2 ou doctest. Vix construit et lance l'exécutable inscrit, puis juge le résultat du processus. La bibliothèque fournit sa syntaxe d'assertion et sa sortie par cas.

**vix.toml**

```toml
format = 1

[project]
name = "tests"

[[targets]]
name = "app"
kind = "executable"
sources = ["src/main.cpp"]

[[targets]]
name = "check"
kind = "executable"
sources = ["tests/check.cpp"]

[[tests]]
name = "arithmetic"
target = "check"
```

**src/main.cpp** est le programme minimal complet présenté plus haut.

**tests/check.cpp**

```cpp
int main()
{
    return 2 + 3 == 5 ? 0 : 1;
}
```

**Terminal** (après la première compilation) :

```console
$ vix test --diagnostics=off
Testing arithmetic 0.00s
Testing tests
    arithmetic ... ok
Finished 1 passed, 0 failed
```

`vix test` s'exécute depuis la racine du projet. La valeur `0.00s` a été observée localement et varie selon l'environnement. CTest appartient au flux CMake externe distinct. Voir [`vix test`](/docs/toolchain/commands/test/) pour le filtrage, les diagnostics et les bibliothèques de tests tierces.

La même forme de manifeste a été vérifiée avec des bibliothèques de tests C++ établies. Le framework change les sources et les entrées de compilation du programme de test ; Vix voit toujours un exécutable inscrit :

| Bibliothèque | Entrées de cible dans l'exemple vérifié | Exemple complet |
| --- | --- | --- |
| GoogleTest 1.14.0 | Source du test et fichiers d'origine `gtest-all.cc` et `gtest_main.cc`, avec les racines d'inclusion d'origine. | [GoogleTest avec `vix test`](/docs/toolchain/commands/test/#googletest) |
| Catch2 v3.4.0 | Source du test et fichier `.cpp` agrégé de Catch2, avec son répertoire d'en-têtes. | [Catch2 avec `vix test`](/docs/toolchain/commands/test/#catch2) |
| doctest 2.4.12 | Unité de traduction du test définissant le point d'entrée de doctest et incluant son en-tête unique. | [doctest avec `vix test`](/docs/toolchain/commands/test/#doctest) |

## Dépendances des paquets

`[[packages]]` déclare des dépendances directes du Registre ou de Git. Cette table ne sélectionne pas elle-même une version et ne rend pas toutes les exportations de chaque paquet accessibles à chaque cible. La résolution produit [`vix.lock`](/docs/toolchain/manifests/vix-lock/) ; [`[[targets.package-uses]]`](#field-targets-package-uses) associe une cible du projet à un alias déclaré et à une cible exportée du paquet. [`vix add`](/docs/toolchain/commands/add/) peut écrire ces déclarations et verrouiller le graphe ; [`vix install`](/docs/toolchain/commands/install/) matérialise le graphe verrouillé.

Une déclaration du Registre contient `alias`, `source = "registry"`, `registry`, `publisher`, `name` et une table `requirement` avec exactement une version `exact` ou `compatible`. Une exigence exacte sélectionne cette version ; une exigence compatible sélectionne une version stable admissible selon les règles de Vix. Une déclaration Git contient `alias`, `source = "git"`, `repository` et une table `revision` avec exactement un sélecteur `commit`, `tag` ou `branch`. Le dépôt doit contenir un contrat de paquet valide. Ces fragments présentent les deux formes acceptées ; remplacez-les par une identité et une source vérifiées avant utilisation :

```toml
[[packages]]
alias = "math"
source = "registry"
registry = "vix"
publisher = "publisher"
name = "math-lib"
requirement = { exact = "1.0.0" }
```

```toml
[[packages]]
alias = "git-math-lib"
source = "git"
repository = "https://git.example.org/math-lib.git"
revision = { branch = "main" }
```

Une cible peut ensuite utiliser explicitement une exportation du paquet :

```toml
[[targets.package-uses]]
package = "math"
target = "core"
visibility = "private"
```

L'identifiant du paquet, l'exportation et l'URL de ces fragments de schéma sont illustratifs ; ils ne prétendent pas qu'un tel paquet existe. Choisissez un paquet publié ou un dépôt Git doté d'un `vix.package.toml` valide, puis résolvez la dépendance avant de construire. Consultez la [référence de confiance du Registre](/docs/toolchain/manifests/registries-toml/) avant d'acquérir des paquets du Registre.

### Projet utilisant un paquet Git

Une dépendance Git désigne un dépôt et un sélecteur de commit, d'étiquette ou de branche. Le paquet doit exposer une cible par `vix.package.toml` ; un utilisateur associe cette exportation par `[[targets.package-uses]]`. Les formes de déclaration et d'association précédentes constituent la partie de ce flux qui appartient à `vix.toml`. [`vix add`](/docs/toolchain/commands/add/) et le [guide des dépendances](/docs/toolchain/dependencies/) expliquent l'acquisition et la création du verrou.

Le planificateur direct refuse les `package-uses` non vérifiées, mais l'entrée normale de construction résout et valide le graphe verrouillé avant de planifier. Cette voie de production existe dans les sources des CLI Vix 3.0.0 et 3.0.1 publiés. Sous Linux x86-64, les exportations de paquets Vix natifs entrent dans le plan du moteur ; une exportation `cmake-config` explicitement utilisée choisit la voie de compatibilité CMake. Les autres hôtes publiés utilisent par défaut le moteur de compatibilité généré. Un manifeste analysé ne prouve toujours pas qu'un paquet donné compile ou se lie dans tous les environnements. Les premiers exemples d'exécution de cette page conservent leur révision de développement indiquée.

Les alias sont uniques dans le projet et identifient localement les dépendances ; ce ne sont pas des identités d'éditeur. Le champ `source` d'un paquet détermine les champs voisins acceptés. `compatible` ne peut pas prendre une préversion comme base. Un `commit` Git doit être un identifiant complet d'objet hexadécimal minuscule de 40 ou 64 caractères. Les alias en double, sélecteurs invalides, alias inconnus dans `package-uses` et associations alias/exportation en double échouent à la validation. L'existence de l'exportation et l'intégrité du contenu sont contrôlées lors de la préparation du graphe résolu, pas à la seule analyse du TOML.

## Édition de liens et bibliothèques externes

`[targets.uses]` lie les bibliothèques appartenant au projet à leurs utilisateurs et transmet les exigences d'utilisation prises en charge. `[[targets.package-uses]]` apporte les exportations sélectionnées des paquets. `[targets.sdk]` sélectionne les composants installés du SDK Vix et leurs exigences d'édition de liens déclarées. Le manifeste natif de format 1 ne contient aucun champ pour un nom arbitraire de bibliothèque système, un répertoire de recherche des bibliothèques, une option brute de l'éditeur de liens ou un chemin de bibliothèque précompilée. Les bibliothèques existantes peuvent participer lorsqu'elles sont enveloppées dans une cible native ou une intégration de paquet prises en charge ; les projets CMake externes et les exportations `cmake-config` empruntent la voie de compatibilité quand elle est nécessaire. C'est une limite réelle lors de la migration d'un projet dépendant de scripts d'édition de liens personnalisés ou de paquets système hors des abstractions prises en charge.

Sur l'hôte Linux x86-64 testé, le moteur natif ordinaire exigeait un compilateur C++, un éditeur de liens, un archiveur, des bibliothèques système et un SDK Vix installé, mais ni CMake ni Ninja. Une exportation CMake-config externe sélectionnée ou un projet CMake externe exige les outils correspondants. L'implémentation Vix possède aussi des conditions de recours au moteur de compatibilité sur d'autres hôtes ; une analyse TOML réussie ne garantit pas partout la même voie de moteur natif.

## Configuration de construction et limites des plateformes

Le format 1 ne comprend aucun champ `[build]`, `[profile]`, `[platform]`, de source conditionnelle, de répertoire de sortie, de chemin de compilateur, d'optimisation, de politique d'avertissements ni d'option libre de compilateur ou d'éditeur de liens. N'ajoutez pas ces tables pour imiter un autre système de construction. Les options comme `--release`, `--platform`, les modes d'assainisseur et le nombre de travaux appartiennent aux commandes ; leurs effets selon le mode sont décrits par [`vix build`](/docs/toolchain/commands/build/) et [`vix run`](/docs/toolchain/commands/run/). Dans le moteur Linux natif testé, `vix build --platform aarch64-linux-gnu` était accepté et indiquait `Up to date` pour un artefact de l'hôte : la valeur publique de plateforme n'était pas transmise au planificateur dans cette voie. N'interprétez pas l'acceptation d'une option comme preuve de compilation croisée. Une véritable construction croisée exige aussi un compilateur, un éditeur de liens, des bibliothèques et un SDK pour la cible demandée.

## De CMake à un projet natif

Un petit projet CMake peut être exprimé avec le même fichier source et une cible native si ses exigences entrent dans le format 1. La configuration CMake externe ci-dessous a été construite et lancée séparément par Vix ; le manifeste natif ci-dessous a également été construit et lancé après sélection de celui-ci comme seule autorité du projet.

**main.cpp** est le programme minimal complet présenté plus haut.

**CMakeLists.txt**

```cmake
cmake_minimum_required(VERSION 3.20)
project(hello LANGUAGES CXX)
add_executable(hello main.cpp)
set_property(TARGET hello PROPERTY CXX_STANDARD 20)
```

**Terminal : projet CMake externe**

```console
$ vix build --quiet
Compiling hello
Linking hello
$ vix run --quiet --diagnostics=off
Compiling hello
Linking hello
Hello, Vix!
```

Le projet natif correspondant utilise ce `vix.toml` complet à côté du même `main.cpp` :

```toml
format = 1

[project]
name = "hello"

[[targets]]
name = "hello"
kind = "executable"
sources = ["main.cpp"]
```

**Terminal : projet natif**

```console
$ vix build --quiet
$ vix run --quiet --diagnostics=off
Hello, Vix!
```

La cible native possède la même source et le même C++20 par défaut. Pour une bibliothèque CMake, les concepts analogues pris en charge sont une cible `static` ou `shared`, des `sources` explicites, des `includes` publics et des relations `uses` entre cibles. Il n'existe aucune conversion automatique de `find_package`, des expressions de générateur, des commandes personnalisées, des options arbitraires de l'éditeur de liens ou des propriétés CTest. [`vix init`](/docs/toolchain/commands/init/) n'écrit qu'un manifeste initial et ne les traduit pas. Si un répertoire contient à la fois `CMakeLists.txt` et `vix.toml`, la découverte refuse l'autorité ambiguë ; conservez une copie de migration distincte ou choisissez une configuration avant d'appeler Vix.

## Validation et échecs

L'analyseur vérifie la syntaxe TOML, les clés obligatoires, les types, les formes de sources distinguées par leur type et les clés inconnues. La validation sémantique vérifie les types de cibles, les exigences de sources, la visibilité, les définitions, les relations entre cibles et les cycles, les alias de paquets, les inscriptions de tests et les règles de chemins. La validation du graphe des paquets, l'existence des sources, l'exécution du compilateur et l'édition de liens peuvent échouer plus tard. La commande de construction publique enveloppe ces échecs avec [`error[B0000]`](/docs/diagnostics/B0000/) dans le CLI testé ; la note précise l'échec immédiat, mais l'identité générique ne désigne pas une cause racine unique.

Ces petits manifestes en échec ont chacun été exécutés dans un répertoire isolé avec un `main.cpp` par ailleurs valide :

| Modification du manifeste minimal | Note `vix build` observée | Correction |
| --- | --- | --- |
| Omettre `[project].name` | `required field is missing` | Ajouter un nom sous forme de chaîne non vide. |
| Écrire `sources = "main.cpp"` | `expected an array` | Utiliser un tableau de chaînes. |
| Ajouter une table `[build]` inconnue | `unknown field` | Supprimer la table ; utiliser les champs et options de commande pris en charge. |
| Définir `cxx-standard = "c++17"` | `expected c++20 or c++23` | Sélectionner un standard accepté. |
| Nommer une source absente | `native project paths are invalid or missing` | Corriger le chemin ou fournir le fichier. |
| Répéter un nom de cible ou faire utiliser sa propre cible | `native project semantic validation failed` | Donner un nom unique à chaque cible et supprimer la relation invalide. |

Par exemple, ce manifeste complet sélectionne une source absente de son répertoire :

```toml
format = 1

[project]
name = "example"

[[targets]]
name = "app"
kind = "executable"
sources = ["absent.cpp"]
```

**Terminal**

```console
$ vix build
error[B0000]: Native build failed
  = note: native project paths are invalid or missing
```

Le code de sortie observé était 2. Ajoutez le fichier ou corrigez le chemin relatif au projet. La note du diagnostic peut être plus précise dans d'autres commandes ou révisions ; utilisez le champ et le contexte de commande signalés au lieu de considérer `B0000` comme propre aux fichiers manquants. Les déclarations de paquets invalides et le contenu acquis indisponible font aussi échouer la construction, mais leur correction relève du [flux des dépendances](/docs/toolchain/dependencies/).

## Recherche par chemin de champ

Ces chemins suivent l'imbrication des tables TOML. Les liens de la première colonne sont des ancres stables pour chaque champ public. Les sélections des paquets et les identités du graphe appartiennent au `vix.lock` généré, pas à ce tableau.

| Chemin du champ | Valeur | Contrat |
| --- | --- | --- |
| <a id="field-format"></a>[`format`](#field-format) | entier | Version `1` obligatoire de la grammaire. |
| <a id="field-packages"></a>[`packages`](#field-packages) | tableau de tables | Dépendances racines facultatives des paquets. |
| <a id="field-packages-alias"></a>[`packages.alias`](#field-packages-alias) | chaîne | Alias de dépendance obligatoire, unique dans le projet. |
| <a id="field-packages-name"></a>[`packages.name`](#field-packages-name) | chaîne | Nom du paquet du Registre, obligatoire pour cette source. |
| <a id="field-packages-publisher"></a>[`packages.publisher`](#field-packages-publisher) | chaîne | Espace de noms de l'éditeur, obligatoire pour une source Registre. |
| <a id="field-packages-registry"></a>[`packages.registry`](#field-packages-registry) | chaîne | Identifiant du Registre logique, obligatoire pour cette source. |
| <a id="field-packages-repository"></a>[`packages.repository`](#field-packages-repository) | chaîne | Adresse du dépôt Git, obligatoire pour une source Git. |
| <a id="field-packages-requirement"></a>[`packages.requirement`](#field-packages-requirement) | table | Exigence de version du Registre ; choisir exactement un sélecteur. |
| <a id="field-packages-requirement-compatible"></a>[`packages.requirement.compatible`](#field-packages-requirement-compatible) | chaîne de version | Exigence compatible du Registre, excluant `exact`. |
| <a id="field-packages-requirement-exact"></a>[`packages.requirement.exact`](#field-packages-requirement-exact) | chaîne de version | Version exacte du Registre, excluant `compatible`. |
| <a id="field-packages-revision"></a>[`packages.revision`](#field-packages-revision) | table | Sélecteur de révision Git ; choisir exactement un sélecteur. |
| <a id="field-packages-revision-branch"></a>[`packages.revision.branch`](#field-packages-revision-branch) | chaîne | Branche Git à résoudre, excluant `tag` et `commit`. |
| <a id="field-packages-revision-commit"></a>[`packages.revision.commit`](#field-packages-revision-commit) | identifiant complet d'objet Git | Commit Git exact, excluant `branch` et `tag`. |
| <a id="field-packages-revision-tag"></a>[`packages.revision.tag`](#field-packages-revision-tag) | chaîne | Étiquette Git à résoudre, excluant `branch` et `commit`. |
| <a id="field-packages-source"></a>[`packages.source`](#field-packages-source) | `registry` ou `git` | Source d'acquisition obligatoire ; détermine les champs voisins valides. |
| <a id="field-project"></a>[`project`](#field-project) | table | Description obligatoire du projet natif. |
| <a id="field-project-cxx-standard"></a>[`project.cxx-standard`](#field-project-cxx-standard) | `c++20` ou `c++23` | Valeur de projet facultative ; le moteur natif utilise C++20 si elle est absente. |
| <a id="field-project-name"></a>[`project.name`](#field-project-name) | chaîne non vide | Identité obligatoire du projet. |
| <a id="field-targets"></a>[`targets`](#field-targets) | tableau de tables | Tableau de cibles obligatoire ; `[]` est analysé, mais ne donne aucune cible à Build. |
| <a id="field-targets-cxx-standard"></a>[`targets.cxx-standard`](#field-targets-cxx-standard) | `c++20` ou `c++23` | Remplacement facultatif, propre à la cible, du mode de langage du projet. |
| <a id="field-targets-definitions"></a>[`targets.definitions`](#field-targets-definitions) | table | Définitions facultatives du préprocesseur, selon la visibilité. |
| <a id="field-targets-definitions-interface"></a>[`targets.definitions.interface`](#field-targets-definitions-interface) | tableau de chaînes | Définitions destinées aux utilisateurs ; le planificateur natif testé les agrège aussi pour une cible compilée qui les déclare. |
| <a id="field-targets-definitions-private"></a>[`targets.definitions.private`](#field-targets-definitions-private) | tableau de chaînes | Définitions réservées à cette cible. |
| <a id="field-targets-definitions-public"></a>[`targets.definitions.public`](#field-targets-definitions-public) | tableau de chaînes | Définitions pour cette cible et ses utilisateurs. |
| <a id="field-targets-includes"></a>[`targets.includes`](#field-targets-includes) | table | Répertoires d'inclusion facultatifs, selon la visibilité. |
| <a id="field-targets-includes-interface"></a>[`targets.includes.interface`](#field-targets-includes-interface) | tableau de chemins | Racines d'inclusion destinées aux utilisateurs ; le planificateur natif testé les transmet aussi à une cible compilée qui les déclare. |
| <a id="field-targets-includes-private"></a>[`targets.includes.private`](#field-targets-includes-private) | tableau de chemins | Racines d'inclusion réservées à cette cible. |
| <a id="field-targets-includes-public"></a>[`targets.includes.public`](#field-targets-includes-public) | tableau de chemins | Racines d'inclusion utilisées ici et transmises aux utilisateurs. |
| <a id="field-targets-kind"></a>[`targets.kind`](#field-targets-kind) | chaîne énumérée | `executable`, `static`, `shared` ou `interface` obligatoire. |
| <a id="field-targets-name"></a>[`targets.name`](#field-targets-name) | chaîne non vide | Nom unique obligatoire de la cible. |
| <a id="field-targets-package-uses"></a>[`targets.package-uses`](#field-targets-package-uses) | tableau de tables | Associations facultatives entre alias de paquet et cible exportée. |
| <a id="field-targets-package-uses-package"></a>[`targets.package-uses.package`](#field-targets-package-uses-package) | chaîne | Alias obligatoire d'un paquet déclaré. |
| <a id="field-targets-package-uses-target"></a>[`targets.package-uses.target`](#field-targets-package-uses-target) | chaîne | Nom obligatoire d'une exportation de ce paquet. |
| <a id="field-targets-package-uses-visibility"></a>[`targets.package-uses.visibility`](#field-targets-package-uses-visibility) | chaîne énumérée | Visibilité obligatoire de cette utilisation de paquet. |
| <a id="field-targets-sdk"></a>[`targets.sdk`](#field-targets-sdk) | table | Exigences facultatives de composants intégrés du SDK. |
| <a id="field-targets-sdk-private"></a>[`targets.sdk.private`](#field-targets-sdk-private) | tableau de chaînes | Composants SDK nécessaires uniquement à cette cible. |
| <a id="field-targets-sdk-public"></a>[`targets.sdk.public`](#field-targets-sdk-public) | tableau de chaînes | Composants SDK transmis aux utilisateurs. |
| <a id="field-targets-sources"></a>[`targets.sources`](#field-targets-sources) | tableau de chemins | Unités de traduction appartenant au projet ; les types de cibles compilées exigent des sources. |
| <a id="field-targets-uses"></a>[`targets.uses`](#field-targets-uses) | table | Noms facultatifs d'autres cibles du projet selon la visibilité. |
| <a id="field-targets-uses-interface"></a>[`targets.uses.interface`](#field-targets-uses-interface) | tableau de chaînes | Utilisations de cibles destinées aux utilisateurs ; le planificateur natif testé agrège aussi les utilisations directes pour une cible compilée qui les déclare. |
| <a id="field-targets-uses-private"></a>[`targets.uses.private`](#field-targets-uses-private) | tableau de chaînes | Exigences de cibles utilisées uniquement ici. |
| <a id="field-targets-uses-public"></a>[`targets.uses.public`](#field-targets-uses-public) | tableau de chaînes | Exigences de cibles utilisées ici et transmises aux utilisateurs. |
| <a id="field-tests"></a>[`tests`](#field-tests) | tableau de tables | Cas de tests inscrits facultatifs. |
| <a id="field-tests-name"></a>[`tests.name`](#field-tests-name) | chaîne non vide | Identité obligatoire du test utilisée pour le filtrage et les rapports. |
| <a id="field-tests-target"></a>[`tests.target`](#field-tests-target) | chaîne | Nom obligatoire d'une cible exécutable à lancer comme test. |

## Code source

- [TomlParser.cpp: grammaire du format 1 et analyse stricte des champs](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/TomlParser.cpp)
- [Validation.cpp: contraintes des projets natifs et des chemins](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/Validation.cpp)
- [ProjectDiscovery.cpp: découverte des projets natifs et externes](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/ProjectDiscovery.cpp)
- [NativeBuildPlanner.cpp: planification du compilateur, de l’archivage et de l’éditeur de liens](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeBuildPlanner.cpp)
- [NativeDevelopmentRuntime.cpp: choix du moteur, préparation des paquets et exécution des tests](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeDevelopmentRuntime.cpp)

## Documentation associée

- [Fichiers de projet et de paquet](/docs/toolchain/manifests/)
- [`vix.lock`](/docs/toolchain/manifests/vix-lock/)
- [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/)
- [Système de construction](/docs/toolchain/build-system/)
- [`vix new`](/docs/toolchain/commands/new/)
- [`vix init`](/docs/toolchain/commands/init/)
- [`vix build`](/docs/toolchain/commands/build/)
- [`vix run`](/docs/toolchain/commands/run/)
- [`vix test`](/docs/toolchain/commands/test/)
- [Dépendances](/docs/toolchain/dependencies/)
- [Diagnostics](/docs/diagnostics/)
