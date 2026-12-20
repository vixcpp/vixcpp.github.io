# `vix build`

`vix build` construit une cible de projet ou un fichier source C++. La commande compile et effectue l'édition de liens ; elle ne lance pas le programme produit. Un projet natif est décrit par `vix.toml` et, sur l'hôte Linux qualifié décrit plus loin, construit par le moteur de construction Vix. Un projet CMake externe existant emprunte une voie de compatibilité distincte. Les deux nécessitent une chaîne d'outils C++ fonctionnelle ; Vix ne fournit pas de compilateur C++.

```text
vix build [target|source.cpp] [options]
```

Sans argument positionnel, Vix cherche un projet depuis le répertoire courant vers ses parents et construit ses cibles constructibles. Un nom de cible sélectionne celle-ci et ses dépendances. Un chemin `.cpp` sélectionne le flux à fichier source unique, même depuis un projet. En revanche, [`vix run`](/docs/toolchain/commands/run/) construit si nécessaire puis exécute une cible de projet, tandis que `vix main.cpp` construit si nécessaire et lance une source autonome. Une construction échouée renvoie un code non nul et ne doit pas être considérée comme un résultat exécutable.

Les observations de cette page ont été faites sous Linux x86-64 avec `vix 3.0.0-dev.127227c` installé. Le dépôt Vix inspecté correspond à `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`, avec la source CLI à [`076a8be52e91219d7ed5425770acf73f28750440`](https://github.com/vixcpp/cli/tree/076a8be52e91219d7ed5425770acf73f28750440) et sa dépendance au moteur natif à `53812205c13c51bdc787ba9642f3338f6a210737`. Le CLI installé identifie une **autre révision** que la source CLI inspectée ; son commit n'était pas disponible dans ce dépôt pour une comparaison complète. Aucune différence n'a été établie pour la syntaxe publique exercée, mais les voies seulement inspectées dans la source ne sont pas présentées comme validées avec l'exécutable installé. Les sorties et vérifications d'artefacts affichées proviennent de cet exécutable. Les durées de construction et les noms internes de contexte sont des observations, pas des contrats stables de sortie.

<!-- version-history:managed-runtime:start -->
## Historique des versions

<p class="technical-scroll-hint">Faites défiler horizontalement pour voir toutes les colonnes.</p>
<div class="technical-table-scroll" role="region" aria-label="historique des versions de l'environnement d'exécution géré" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">Concerne</th><th scope="col"><a href="/docs/statuses/#behavior-status">État</a></th><th scope="col">Comportement observable</th><th scope="col">Limites restantes</th></tr></thead><tbody><tr><td>3.0.0</td><td>Constructions Linux natives et autonomes utilisant OpenSSL géré par le SDK</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Problème connu</span></td><td>Une construction pouvait omettre .vix-runtime lorsque les noms de fichiers du SDK différaient des SONAME ELF. L'exécutable pouvait ne pas se charger ou utiliser à la place une bibliothèque système disponible.</td><td>Le problème nécessitait une dépendance dynamique gérée ; il n'affectait pas toutes les constructions ni les bibliothèques statiques.</td></tr><tr><td>3.0.1</td><td>Publication de l'environnement d'exécution natif et autonome ELF sous Linux</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Résolu</span></td><td>La chaîne d'outils lit le SONAME de bibliothèque vérifié du SDK, publie les octets correspondants sous ce nom d'exécution et vérifie les identités SHA-256 et les reçus d'exécution, y compris pour les constructions en cache.</td><td>Le paquet doit accompagner l'exécutable lors d'un déplacement. La correction ne qualifie pas les bibliothèques système arbitraires et ne modifie pas les règles d'exécution hors de Linux.</td></tr></tbody></table></div>

Sources du comportement ci-dessus : [Vix 3.0.0](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/SdkUsage.cpp) · [Vix 3.0.1](https://github.com/vixcpp/cli/blob/484e4c92819ad6144dfcc9de8dbafb5b0845359a/src/project/native/SdkUsage.cpp). Les exemples d'exécution ailleurs sur cette page conservent les versions qu'ils indiquent.
<!-- version-history:managed-runtime:end -->

## Aide de la commande

Voici la sortie complète de `vix build --help` du CLI installé. `vix help build` a affiché le même texte.

```console
$ vix build --help
Usage:
  vix build [target|source.cpp] [options]

Build a project target or one C++ source file.

Arguments:
  [target]                  Optional project target
  [source.cpp]              Build a single C++ source file

Options:
  -d, --dir <path>          Project directory
  -j, --jobs <n>            Number of parallel jobs
  --clean                   Remove Vix build state, then rebuild
  -p, --platform <triple>   Build for a target platform
  -o, --out <path>          Output path for one source file
  -r, --release             Build with release settings
  --verbose                 Show additional build details
  -q, --quiet               Reduce command output
  -h, --help                Show this help

Advanced:
  -m, --cmake <args...>    Configure arguments for external CMake projects
  -c, --compiler <args...> Compiler arguments for one source file
  -l, --linker <args...>   Linker arguments for one source file
  Groups end at another group or Vix option; use -c=<arg> for collisions.

Diagnostics:
  Diagnostics are off by default; select a mode explicitly.
  --san                     ASan + UBSan
  --asan                    Detect memory-safety errors
  --ubsan                   Detect undefined behavior
  --tsan                    Detect data races
Examples:
  vix build
  vix build app
  vix build src/tool.cpp
  vix build -r -j 8
  vix build -m=-DFOO=ON
  vix build --platform aarch64-linux-gnu
```

L'aide décrit la syntaxe acceptée. La [sélection de plateforme](#target-platforms) présente des limites propres aux modes qu'on ne peut pas déduire de la seule ligne d'aide. La [référence des options](#public-options) explique chaque option.

## Un fichier source

Créez `main.cpp` dans un répertoire de travail autrement vide.

**main.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
    vix::print("Hello, Vix!");
}
```

**Terminal**

```console
$ vix build main.cpp
Compiling main...
Compiling main 0.75s
Finished debug build in 0.79s
Output ./main
$ ./main
Hello, Vix!
```

La progression du compilateur ci-dessus a été écrite sur stderr et le résumé sur stdout. L'exemple a produit `./main` dans le répertoire d'appel sur cet hôte Unix. Windows utilise le suffixe `.exe`. La commande accepte une entrée `.cpp` unique ; l'interface publique de format 1 refuse `.cc` et `.cxx` comme suffixes d'une source autonome. Le compilateur du mode script direct et son SDK sont distincts du planificateur de manifeste natif.

Une source située dans un autre répertoire publie malgré tout l'exécutable par défaut dans le répertoire **d'appel** :

**src/other.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
    vix::print("Other source");
}
```

**Terminal**

```console
$ vix build src/other.cpp
Compiling other...
Compiling other 0.77s
Finished debug build in 0.81s
Output ./other
```

Utilisez `--out` pour un autre nom de sortie. Le répertoire parent de la destination doit déjà exister ; Vix ne le crée pas. `--out` est relatif au répertoire d'appel, sauf si son chemin est absolu. Les commandes suivantes ont été lancées après la création de `bin/` :

```console
$ vix build main.cpp -o bin/hello
Finished debug build in 0.04s
Output ./bin/hello
$ vix build main.cpp --release -o release/hello
Compiling main...
Compiling main 0.81s
Finished release build in 0.85s
Output ./release/hello
```

La seconde commande a été lancée après la création de `release/`. La première a réutilisé un artefact de script déjà compilé ; le passage aux réglages de publication a relancé la compilation. Sur cette installation, une construction par défaut inchangée a affiché :

```console
$ vix build main.cpp
Up to date main
Output ./main
```

Une modification de la source ou des arguments de construction amène le cache du mode script à réévaluer la compilation. `--clean` est accepté pour une source unique, mais ce CLI installé a encore affiché `Up to date main` pour une source inchangée après `vix build main.cpp --clean` ; n'utilisez pas cette option comme preuve que le cache du mode script direct a été vidé. L'exécutable publié dépend aussi du chargeur de l'hôte, de l'environnement d'exécution C++, des bibliothèques système et éventuellement de bibliothèques dynamiques gérées par le SDK. Ce `main` particulier était lié aux bibliothèques système `libstdc++`, `libc`, `libm` et `libgcc_s` ; il n'avait aucun répertoire compagnon `.vix-runtime/`. Si un composant SDK utilisé exige une bibliothèque dynamique gérée, la publication autonome peut créer un répertoire compagnon `.vix-runtime/<SDK fingerprint>/` et un chemin de recherche relatif à l'exécution. Distribuez ce répertoire avec l'exécutable lorsqu'il existe. La publication refuse une destination non sûre, dont un parent absent ; une construction échouée ne doit pas être supposée avoir remplacé une sortie valide existante.

## Projets natifs : `vix.toml` et le moteur

Le plus petit projet natif utile possède un manifeste de format 1 et au moins une cible constructible. Le nom du projet identifie le projet ; celui de la cible désigne ce qui peut être construit. Les sources sont énumérées explicitement. Aucun parcours implicite de `src/` n'a lieu.

**Fichiers du projet**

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
cxx-standard = "c++20"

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
}
```

**Terminal**

```console
$ vix build
Compiling hello...
Compiling hello 0.71s
Linking hello 0.08s
Finished debug build in 0.84s
$ vix build
Up to date
$ vix build hello --verbose
Up to date hello
```

Sur l'hôte testé, l'exécutable se trouvait sous `.vix/build/<context>/backend/hello` et un objet sous `backend/objects/hello/`. Le répertoire de contexte est dérivé de la configuration et de l'identité de la chaîne d'outils ; n'inscrivez pas son empreinte en dur. `.vix/build/` contient les objets intermédiaires, les fichiers de dépendances, les signatures et l'état de construction. Ce n'est pas une organisation de distribution. La construction native n'a pas produit `./hello` ; [`vix run hello`](/docs/toolchain/commands/run/) sélectionne et lance la cible construite.

Le moteur natif utilise le manifeste pour former un graphe de tâches de compilation et d'édition de liens. Sur Linux x86-64 qualifié, les projets natifs ordinaires utilisent ce moteur sans nécessiter CMake ou Ninja. Un compilateur, un éditeur de liens, un archiveur, des bibliothèques système et un SDK adaptés restent nécessaires. Les projets CMake externes empruntent une voie d'intégration distincte. Les outils employés pour construire Vix lui-même ne définissent pas les exigences de construction d'une application Vix.

La source examinée sélectionne un moteur de compatibilité CMake sur les hôtes où le planificateur natif n'est pas activé, ainsi que lorsqu'une cible de paquet natif résolue nécessite un paquet CMake-config externe. Ce moteur exige CMake et Ninja. Un projet natif utilisant un tel paquet a également besoin de ces outils de compatibilité. Le planificateur natif refuse les variables d'environnement `CXXFLAGS` et `CPPFLAGS` non vides, car il ne peut pas prendre leurs effets en compte dans son plan ; utilisez plutôt les déclarations du manifeste prises en charge. Les résultats d'exécution sous Linux n'établissent pas le comportement de macOS, Windows, Android ou d'une autre architecture.

### Champs du manifeste influençant la construction

L'analyseur du format 1 n'accepte à la racine que `format`, `project`, `packages`, `targets` et `tests`. `[project]` accepte `name` et `cxx-standard`. Une cible accepte `name`, `kind`, `sources`, `cxx-standard`, `includes`, `uses`, `definitions`, `package-uses` et `sdk`. Les champs inconnus font échouer l'analyse au lieu d'être interprétés silencieusement comme options du compilateur. La [référence du manifeste](/docs/toolchain/manifests/vix-toml/) donne le schéma exact et les règles de validation de chaque champ.

| Déclaration | Effet sur la construction |
| --- | --- |
| `format = 1` | Sélectionne le format de manifeste pris en charge. |
| `[project].name` | Identité obligatoire du projet ; ne nomme pas toutes les sorties. |
| `[project].cxx-standard` | Valeur par défaut facultative `c++20` ou `c++23` ; le planificateur qualifié utilise C++20 par défaut. |
| `[[targets]].name` et `kind` | Identité unique de cible et modèle d'artefact `executable`, `static`, `shared` ou `interface`. |
| `sources` | Entrées explicites normalisées relatives au projet ; les cibles compilées en exigent au moins une. |
| `[targets.includes]` | Racines d'inclusion relatives au projet, regroupées par visibilité `private`, `public` ou `interface`. |
| `[targets.definitions]` | Définitions logiques `NAME` ou `NAME=value`, sans préfixe `-D` du compilateur, selon la visibilité. |
| `[targets.uses]` | Relations vers d'autres cibles du projet, selon la visibilité. |
| `[targets.sdk]` | Exigences de composants du SDK installé, `private` ou `public`. |
| `[[packages]]` et `[[targets.package-uses]]` | Dépendances de paquets résolues et cibles exportées sélectionnées. |
| `[[tests]]` | Inscriptions nommées de tests exécutables pour [`vix test`](/docs/toolchain/commands/test/) ; `vix build` construit les cibles mais n'exécute pas les tests. |

Les valeurs de visibilité prises en charge sont `private` (cible actuelle), `public` (cible actuelle et utilisateurs) et `interface` (utilisateurs). Les exécutables acceptent une utilisation privée ; les cibles d'interface fournissent une utilisation d'interface ; les bibliothèques peuvent exposer des utilisations publiques et d'interface. Les chemins de sources et d'inclusion sont contrôlés par rapport à la racine du projet, y compris après résolution des liens symboliques. Les cycles, les références à des cibles inconnues, les noms en double, les types invalides, l'absence de sources requises et les définitions invalides échouent à la validation. Une table `[project]` n'accepte ni version, ni répertoire de sortie, ni profil, ni options arbitraires de compilateur ou d'éditeur de liens, ni conditions de plateforme dans le format 1. Il n'existe pas non plus de champ de manifeste natif pour des bibliothèques système arbitraires ou des chemins de paquets locaux ; utilisez les composants SDK pris en charge, les dépendances de cibles déclarées, les paquets du Registre ou de Git, ou une intégration de construction externe selon le besoin. N'ajoutez pas de table `[build]` ou `[profile.release]` inventée.

### Plusieurs fichiers sources et dépendances entre cibles

Ce projet construit une bibliothèque statique et un exécutable. La bibliothèque publie son répertoire d'inclusion à son utilisateur, et l'exécutable la nomme par `uses`.

**vix.toml**

```toml
format = 1
[project]
name = "multi"

[[targets]]
name = "lib"
kind = "static"
sources = ["src/lib.cpp"]
[targets.includes]
public = ["include"]

[[targets]]
name = "app"
kind = "executable"
sources = ["src/main.cpp"]
[targets.uses]
private = ["lib"]
```

**include/lib.hpp**

```cpp
#pragma once

int answer();
```

**src/lib.cpp**

```cpp
#include "lib.hpp"

int answer()
{
    return 42;
}
```

**src/main.cpp**

```cpp
#include <vix/Print.hpp>
#include "lib.hpp"

int main()
{
    vix::print(answer());
}
```

**Terminal**

```console
$ vix build app
Compiling app...
Compiling lib...
Linking lib...
Compiling app 0.76s
Compiling lib 0.02s
Linking lib 0.10s
Linking app 0.08s
Finished debug build in 0.90s
$ vix build
Up to date
```

Le contexte observé contenait `backend/app`, `backend/liblib.a` et des fichiers `.o` et `.o.d` distincts pour les deux sources. Le nom de l'archive reflète la cible nommée `lib` ; ce n'est pas une recommandation de nommer toutes les bibliothèques `lib`. Une cible non sélectionnée n'est pas nécessairement construite : sélectionner `app` construit l'ensemble de ses dépendances, tandis que l'absence de cible sélectionne toutes les cibles constructibles du projet dans cette voie native. Une cible nommée `all` est traitée comme une absence de sélection. Un nom inconnu a échoué avec le code de sortie 2 et [`error[B0000]`](/docs/diagnostics/B0000/) :

```console
$ vix build missing
error[B0000]: Native build failed
  = note: native target dependency is missing: missing
```

### Autres types de cibles et exigences d'utilisation

`kind = "shared"` compile et lie une bibliothèque partagée. Ce manifeste et cette source complets ont produit `backend/libvalue.so` sur l'hôte Linux testé :

**vix.toml**

```toml
format = 1
[project]
name = "shared"
[[targets]]
name = "value"
kind = "shared"
sources = ["src/value.cpp"]
```

**src/value.cpp**

```cpp
extern "C" int value()
{
    return 7;
}
```

**Terminal**

```console
$ vix build
Compiling value 0.02s
Linking value 0.03s
Finished debug build in 0.08s
```

Une cible d'interface ne possède aucune source compilée ni fichier de bibliothèque. Elle fournit des exigences aux cibles qui l'utilisent. Cette configuration testée transmet une définition du préprocesseur à `app` :

**vix.toml**

```toml
format = 1
[project]
name = "interface"
[[targets]]
name = "settings"
kind = "interface"
[targets.definitions]
interface = ["VALUE=7"]
[[targets]]
name = "app"
kind = "executable"
sources = ["src/main.cpp"]
[targets.uses]
private = ["settings"]
```

**src/main.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
    vix::print(VALUE);
}
```

**Terminal**

```console
$ vix build
Compiling app...
Compiling app 0.77s
Linking app 0.08s
Finished debug build in 0.91s
```

Le même mécanisme de visibilité s'applique aux chemins d'inclusion et aux utilisations de cibles. Une cible peut remplacer le standard C++ du projet par `cxx-standard = "c++23"` ; changer le réglage du projet à cible unique testé de `c++20` à `c++23` a relancé la compilation et l'édition de liens. Le planificateur natif transmet `-std=c++20` ou `-std=c++23` au compilateur hôte. Il utilise `-g` en développement et `-O3` en publication dans le planificateur Linux inspecté ; la sélection explicite d'un assainisseur ajoute ses propres options de débogage et d'instrumentation. Ces options décrivent l'implémentation de ce planificateur, pas une garantie d'options identiques pour tous les moteurs.

### Paquets, composants SDK et tests

Les entrées `[[packages]]` du manifeste décrivent les dépendances de paquets du Registre ou de Git. Une entrée du Registre indique son Registre, son éditeur, son nom et exactement une version sémantique `exact` ou `compatible`. Une entrée Git indique un dépôt et un sélecteur `commit`, `tag` ou `branch`. `[[targets.package-uses]]` associe un alias de paquet déclaré et une cible exportée à une cible qui l'utilise ; la simple déclaration d'un paquet ne lie pas toutes ses exportations. La résolution peut acquérir les métadonnées et le contenu, gérer `vix.lock` et échouer avant la compilation. Le CLI Vix 3.0.1 publié vérifie le graphe verrouillé des paquets avant que le planificateur Linux x86-64 ne consomme les utilisations de paquets natifs. Une exportation externe `cmake-config` résolue et utilisée par une cible sélectionne la voie de compatibilité CMake. Les autres hôtes publiés utilisent par défaut le moteur de compatibilité généré. Un manifeste analysé ne prouve pas encore qu'un paquet donné se construit dans tous les environnements. Le [guide des dépendances](/docs/toolchain/dependencies/) et la [référence du manifeste](/docs/toolchain/manifests/vix-toml/) décrivent le contrat de résolution. Le comportement des paquets sur cette page provient de l'inspection des sources ; aucun exemple de paquet acquis par le réseau n'a été exécuté ici, il n'est donc pas présenté comme transcription capturée de construction.

`[targets.sdk]` déclare les composants SDK intégrés par leurs noms publiés, avec des tableaux `private` et `public`. Le planificateur charge les métadonnées vérifiées des composants depuis le SDK sélectionné afin d'obtenir racines d'inclusion, options de compilation et d'édition de liens, bibliothèques et dépendances système. La seule présence d'un en-tête SDK ne prouve pas qu'une cible native dispose des exigences d'édition de liens nécessaires. Les programmes simples utilisant `vix::print()` présentés plus haut ont été construits avec le SDK installé sans entrée explicite de composant. La disponibilité et la version du SDK dépendent de l'installation.

Un test inscrit fait référence à une cible exécutable. La configuration suivante a été construite puis testée ; `vix build` n'a pas exécuté `app`.

**vix.toml**

```toml
format = 1
[project]
name = "test"
[[targets]]
name = "app"
kind = "executable"
sources = ["src/main.cpp"]
[[tests]]
name = "smoke"
target = "app"
```

**src/main.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
    vix::print("tested");
}
```

**Terminal**

```console
$ vix build
Compiling app...
Compiling app 0.72s
Linking app 0.08s
Finished debug build in 0.85s
$ vix test
Compiling app...
Compiling app 0.82s
Linking app 0.08s
Testing test
Testing smoke 0.01s
    smoke ... ok
Finished 1 passed, 0 failed
```

## Configuration de construction et construction incrémentale

`vix build` utilise par défaut les réglages de développement. `-r` et `--release` sélectionnent ceux de publication. Dans le moteur natif Linux qualifié, cela change les arguments du compilateur de `-g` à `-O3` et crée un contexte de construction distinct. Ni `[project].cxx-standard` ni un remplacement défini par une cible ne changent. Le CLI installé a produit :

```console
$ vix build --release
Compiling hello...
Compiling hello 0.70s
Linking hello 0.08s
Finished release build in 0.80s
```

Cette transcription utilisait le premier projet `hello` ci-dessus, avant les modifications ultérieures. Le mode publication ne garantit pas un exécutable plus petit ou plus rapide pour tout programme et n'implique pas l'instrumentation par assainisseur. Celle-ci est désactivée par défaut pour build, même en mode développement.

Pour une cible native, le moteur planifie les tâches à partir du manifeste et des dépendances sélectionnées. Il peut réutiliser les objets compilés si la source, les en-têtes observés, l'identité des commandes, l'état pertinent de recherche des inclusions, l'identité du SDK et de la chaîne d'outils ainsi que les sorties attendues correspondent toujours. L'édition de liens peut être évitée si ses entrées et son artefact restent valides. Un artefact attendu absent doit être reconstruit au lieu d'être déclaré à jour. Le moteur enregistre les dépendances d'en-têtes dans des fichiers `.o.d` ; cela n'établit pas une découverte parfaite de toutes les entrées possibles du compilateur. Des changements d'environnement ou de fichiers concurrents pendant la planification peuvent provoquer une reconstruction ou un échec.

Pour une cible native, une deuxième construction inchangée peut afficher `Up to date`. La modification d'une source déclarée, d'un en-tête inclus ou du standard C++ du manifeste a relancé la compilation et l'édition de liens dans le moteur Linux testé. `--clean` supprime le contexte de construction Vix sélectionné et le reconstruit ; le contexte d'une autre configuration peut rester. Cette option ne supprime ni les sources du projet ni les sorties arbitraires. L'exécution d'une source autonome et les projets CMake externes disposent d'autres mécanismes de cache.

`-j 4` demande quatre travaux parallèles. Les compilations indépendantes peuvent se chevaucher, tandis que les arêtes de dépendance continuent de contraindre l'édition de liens. Le moteur choisit le nombre de travaux par défaut ; `--jobs 0` était accepté et utilisait sa sélection automatique sur cette installation. Préférez un entier positif si vous fixez une limite. Une entrée non entière échoue ; une valeur négative séparée comme `-j -1` est analysée comme valeur absente ; `--jobs=-1` était accepté par ce CLI et ne doit pas être utilisé comme réglage documenté du parallélisme. Augmenter le nombre de travaux ne garantit aucune accélération ; compilateur, mémoire et stockage restent des ressources partagées.

```console
$ vix build -j 4
Up to date
```

## Plateformes cibles

`-p, --platform <triple>` est accepté publiquement et normalisé en une sélection de plateforme interne. `native` sélectionne l'hôte par défaut. Un triplet cible nomme un environnement de compilateur et de SDK souhaité ; il ne fournit ni compilateur ni éditeur de liens. Les trois modes de construction diffèrent sensiblement :

| Mode | Comportement Linux installé |
| --- | --- |
| Moteur natif `vix.toml` | La valeur publique de plateforme était acceptée, mais **pas transmise** au planificateur natif dans la voie examinée. `--platform aarch64-linux-gnu` a indiqué `Up to date` pour un artefact x86-64 existant. N'utilisez pas cette combinaison comme preuve de compilation croisée. |
| `.cpp` autonome | La valeur publique était acceptée, mais la délégation de construction autonome ne la transmettait pas. Une construction AArch64 demandée a publié un exécutable ELF x86-64. |
| Projet CMake externe | La valeur atteint la sélection de la chaîne d'outils CMake. Un compilateur croisé, un éditeur de liens, un SDK et des bibliothèques système compatibles restent nécessaires ; l'analyse et la configuration seules ne prouvent pas que l'artefact cible est utilisable. |

Pour l'exemple autonome, une demande AArch64 a tout de même produit un exécutable ELF x86-64 sur l'hôte Linux testé. Le triplet demandé a été accepté sans changer l'architecture du résultat. La construction d'une autre cible par CMake externe exige un compilateur, un éditeur de liens, un SDK et des bibliothèques système compatibles ; la réussite de l'analyse ne suffit pas à établir qu'un artefact cible est utilisable. La sélection de plateforme sur d'autres hôtes reste non vérifiée ici.

## Arguments avancés du compilateur et de l'éditeur de liens

Pour un fichier `.cpp` unique, `-c`/`--compiler` transmet les jetons au compilateur et `-l`/`--linker` à l'éditeur de liens. Les groupes répétés s'accumulent. Un groupe consomme les jetons jusqu'au prochain groupe transmis ou à une option Vix reconnue. Utilisez une forme liée comme `-c=-DVALUE=1` ou `--linker=-Wl,--as-needed` si un jeton transmis risque d'être interprété comme une option Vix. Les jetons sont transmis comme arguments, sans évaluation par l'interpréteur de commandes. Un groupe sans argument échoue. La normalisation interne reconnaît certains anciens noms d'options comme limites de groupe, sans en faire des options publiques.

Cet appel autonome a été construit avec succès :

```console
$ vix build main.cpp -c=-DDEMO=1 -l=-Wl,--as-needed -o args/hello
Compiling main...
Compiling main 0.79s
Finished debug build in 0.84s
Output ./args/hello
```

`args/` existait déjà. Le même mécanisme a accepté deux groupes `--compiler=` répétés et un groupe `--linker=`. Les groupes du compilateur et de l'éditeur de liens sont refusés pour les constructions de projets natifs et externes. Pour les projets natifs, utilisez les champs du manifeste pris en charge pour le standard du langage, les définitions, les inclusions, les utilisations de cibles et les dépendances SDK ou de paquets. Le format 1 ne possède pas d'échappatoire générale dans le manifeste pour des options arbitraires de compilateur ou d'éditeur de liens.

## Projets CMake externes

Si la découverte trouve `CMakeLists.txt` sans `vix.toml` à la même racine de projet, `vix build` traite le répertoire comme un projet CMake externe existant. La commande configure le projet, puis construit la cible CMake par défaut ou nommée avec les outils externes. `-m`/`--cmake` transmet des arguments de **configuration** CMake, pas des arguments du compilateur ni des champs de manifeste natif. CMake et Ninja doivent être disponibles pour cette voie. Vix conserve l'état de construction CMake sous `.vix/build/` ; CMake et Ninja gèrent leurs vérifications des dépendances et leurs fichiers générés. Un autre argument de configuration peut créer ou sélectionner un autre état. Un répertoire contenant les deux fichiers faisant autorité au même niveau est refusé au lieu de deviner le modèle de construction voulu.

**CMakeLists.txt**

```cmake
cmake_minimum_required(VERSION 3.20)
project(external LANGUAGES CXX)
add_executable(external main.cpp)
```

**main.cpp**

```cpp
int main()
{
    return 0;
}
```

**Terminal**

```console
$ vix build
Configuring project
Compiling external
Linking external
Finished debug build in 0.1s
$ vix build
Up to date
$ vix build external -m=-DCMAKE_BUILD_TYPE=Release
Configuring project
Compiling external
Linking external
Finished debug build in 0.1s
```

Le dernier résumé indique `debug`, car l'option Vix `--release` n'était pas sélectionnée ; transmettre une variable CMake par `-m` ne remplace pas le changement de l'étiquette du profil Vix. La configuration CMake réelle du moteur externe est déterminée par la variable transmise et par le projet. L'exécutable construit se trouvait dans le répertoire du moteur CMake, pas publié comme `./external`. Ce mode de compatibilité concerne un projet CMake existant ; il n'est pas nécessaire aux exemples natifs précédents.

## Options publiques

Voici les options publiques de l'aide installée et du normaliseur public d'arguments examiné. Chaque lien mène au contrat correspondant ci-dessous. « Oui » signifie que l'option est acceptée et produit l'effet décrit dans ce mode ; « Acceptée » signifie qu'elle est analysée, mais qu'un effet important manque ou diffère. « Non » signifie que le mode la refuse.

| Option | `.cpp` autonome | `vix.toml` natif | CMake externe |
| --- | --- | --- | --- |
| [`-d`, `--dir`](#directory-d-dir) | Acceptée comme base ; le chemin source reste explicite | Oui | Oui |
| [`-j`, `--jobs`](#parallel-jobs-j-jobs) | Oui | Oui | Oui |
| [`--clean`](#clean-clean) | Acceptée ; le cache direct peut encore indiquer « à jour » | Oui | Oui |
| [`-p`, `--platform`](#platform-p-platform) | Acceptée, sans effet dans la voie testée | Acceptée, sans effet dans la voie testée | Transmise ; chaîne d'outils cible requise |
| [`-o`, `--out`](#output-o-out) | Oui | Non | Non |
| [`-r`, `--release`](#release-r-release) | Oui | Oui | Oui |
| [`--verbose`](#verbose-verbose) | Oui | Oui | Oui |
| [`-q`, `--quiet`](#quiet-q-quiet) | Oui | Oui | Oui |
| [`-h`, `--help`](#help-h-help) | Oui | Oui | Oui |
| [`-m`, `--cmake`](#cmake-arguments-m-cmake) | Non | Non | Oui |
| [`-c`, `--compiler`](#compiler-arguments-c-compiler) | Oui | Non | Non |
| [`-l`, `--linker`](#linker-arguments-l-linker) | Oui | Non | Non |
| [`--san`, `--asan`, `--ubsan`, `--tsan`](#diagnostic-modes) | Oui si le compilateur les prend en charge | Oui si le compilateur les prend en charge | Non |

### Répertoire : `-d`, `--dir`

`-d <path>` ou `--dir <path>` définit le point de départ de la découverte du projet. Celle-ci parcourt les répertoires parents et sélectionne le premier `vix.toml` ou `CMakeLists.txt` ; les deux au même niveau sont ambigus. Avec une source autonome, l'argument source désigne toujours le fichier et la sortie est relative au répertoire d'appel. Un projet absent ou introuvable provoque un échec. `--dir=<path>` est accepté ; une valeur absente constitue une erreur d'argument. Le chemin peut aussi être relatif, comme dans `vix build --dir project` depuis le répertoire parent.

### Travaux parallèles : `-j`, `--jobs`

`-j <n>`, `--jobs <n>` et `--jobs=<n>` fournissent le nombre de travaux au moteur de construction choisi. Sans option, il utilise sa valeur par défaut. Le moteur natif testé accepte `4` et `0` pour la sélection automatique. Un texte invalide produit un diagnostic d'argument ou d'exécution ; les entiers positifs sont le choix portable documenté. Le nombre limite les tâches de construction simultanées ; ce n'est ni une limite de mémoire ni une promesse de performance.

### Nettoyage : `--clean`

`--clean` réinitialise l'état de construction Vix sélectionné avant de construire. Dans le moteur natif, l'implémentation examinée supprime uniquement le répertoire vérifié du contexte correspondant à la configuration choisie et le recrée ; le contexte d'un autre profil peut subsister. La voie CMake externe réinitialise l'état sélectionné et reconfigure. La voie de source autonome acceptait `--clean`, mais une source locale inchangée indiquait toujours `Up to date` ; elle ne démontrait pas de recompilation forcée en mode script direct. Le nettoyage n'est pas une commande de suppression des fichiers sources.

### Plateforme : `-p`, `--platform`

`-p <triple>` et `--platform <triple>` acceptent un triplet cible ; `native` désigne l'hôte. Le [tableau des plateformes](#target-platforms) indique quels modes transmettent réellement cette sélection. Une valeur absente échoue. Pour CMake externe, l'absence des outils croisés ou des entrées du SDK et de l'édition de liens peut échouer lors de la configuration, de la compilation ou de l'édition de liens ; la tentative AArch64 testée a échoué lors de cette dernière.

### Sortie : `-o`, `--out`

`-o <path>` et `--out <path>` choisissent le chemin de publication de l'exécutable autonome. Le chemin peut être relatif au répertoire d'appel courant ou absolu, mais son parent doit exister. Vix refuse `--out` pour les constructions de projets et les destinations de publication non sûres. Sans cette option, l'exécutable prend le nom de base du fichier source dans le répertoire d'appel, avec le suffixe de la plateforme. Une valeur vide ou absente échoue.

### Publication : `-r`, `--release`

Sélectionne les réglages de publication plutôt que ceux de développement par défaut. Dans le planificateur Linux natif testé, la configuration de publication utilise `-O3` au lieu de `-g` et possède un état de construction distinct. Elle ne sélectionne pas automatiquement les assainisseurs. Les autres moteurs choisissent leur configuration de publication correspondante. L'option du CLI choisit un profil de construction ; elle ne réécrit pas `vix.toml`.

### Détails : `--verbose`

Ajoute des détails sur la construction, dont les informations de cache et de stratégie pour une source autonome. Cette option peut exposer les commandes du compilateur, les chemins du moteur et les éléments conservés. Elle ne peut pas être combinée avec `--quiet`. Le libellé exact n'est pas une donnée de construction stable. Dans une construction autonome inchangée testée, stdout indiquait encore `Up to date main` et `Output ./main` ; stderr indiquait en plus `script strategy: direct`, les contrôles de cache et `rebuild reason: cache hit`.

### Mode silencieux : `-q`, `--quiet`

Masque la progression ordinaire et les résumés des constructions réussies. La construction native à jour testée s'est terminée avec 0 sans sortie stdout ni stderr. Elle ne transforme pas les échecs de construction en réussites et ne promet pas l'absence de diagnostics. Elle ne peut pas être combinée avec `--verbose`.

### Aide : `-h`, `--help`

Affiche l'aide de la commande et se termine avec succès sans construire. [`vix help build`](#command-help) permet également de lire la même aide. La sortie capturée figure au début de cette page.

### Arguments CMake : `-m`, `--cmake`

Pour un projet CMake externe seulement, transmet un ou plusieurs arguments de configuration. `-m=-DNAME=VALUE` et `--cmake=-DNAME=VALUE` conservent le trait d'union initial dans l'argument. Les groupes peuvent être répétés et se terminent devant un autre groupe ou une option Vix. Une valeur de groupe absente échoue. Les projets natifs et les sources autonomes refusent les arguments CMake ; un moteur de compatibilité déclenché par un paquet natif ne transforme pas le manifeste public en projet CMake arbitraire.

### Arguments du compilateur : `-c`, `--compiler`

Pour une source `.cpp` unique seulement, transmet un ou plusieurs arguments au compilateur. Les formes courtes, longues et liées sont acceptées. Les groupes répétés s'accumulent. Utilisez la syntaxe liée pour un jeton qui entre en conflit avec l'analyse des options Vix. Les valeurs absentes et les modes de projet incompatibles échouent. Cette option ne configure pas le compilateur d'une cible `vix.toml` native.

### Arguments de l'éditeur de liens : `-l`, `--linker`

Pour une source `.cpp` unique seulement, transmet un ou plusieurs arguments à l'éditeur de liens. Les règles de groupes et de conflits sont les mêmes que pour `--compiler`. Utilisez un jeton adapté au pilote de compilateur et à l'éditeur de liens sélectionnés, comme `-Wl,--as-needed` dans le test ; les options non prises en charge font échouer l'outil sous-jacent. Les constructions de projets natifs et externes refusent cette option de transmission.

### Modes diagnostiques

`--san` sélectionne conjointement AddressSanitizer et UndefinedBehaviorSanitizer ; `--asan` sélectionne AddressSanitizer ; `--ubsan` sélectionne UndefinedBehaviorSanitizer ; `--tsan` sélectionne ThreadSanitizer. Un seul mode peut être choisi. Pour **`vix build`**, aucun n'est sélectionné par défaut ; les politiques de `vix run`, `vix dev` et `vix test` sont distinctes. Un mode choisi agit sur la compilation et l'édition de liens, change le contexte de construction natif et exige un compilateur et un environnement d'exécution compatibles avec la plateforme. Il ne lance pas le programme et ne diagnostique pas d'erreur d'exécution pendant la construction. Les constructions natives Linux locales ont réussi avec chacun de `--asan`, `--ubsan` et `--tsan` ; les constructions autonomes ont réussi avec `--asan` et `--san`. La publication combinée à `--asan` a été construite avec succès. Un projet CMake externe arbitraire refuse ces modes Vix ; configurez l'instrumentation dans les réglages CMake propres au projet. Certaines combinaisons d'assainisseurs sont incompatibles ; l'interface publique refuse plusieurs options de mode au lieu de les fusionner.

```console
$ vix build main.cpp --san --asan
error[A0000]: Choose at most one diagnostic mode (--san, --asan, --ubsan, or --tsan).
```

La combinaison refusée produit un diagnostic d'argument [`error[A0000]`](/docs/diagnostics/A0000/) ; aucune construction ne commence.

## Sortie de construction, échecs et codes de sortie

### Paquets du Registre verrouillés et révocation

Une construction native prépare le contenu des paquets à partir du `vix.lock` actuel avant de compiler les cibles qui en dépendent. Lorsqu'une acquisition en ligne contrôle les métadonnées authentifiées du Registre, une publication verrouillée devenue révoquée est refusée même si ses octets restent en cache. La construction signale un échec de préparation du paquet avec [`error[B0000]`](/docs/diagnostics/B0000/) et les éléments de la révocation dans ses notes. Un verrou fixe la version et l'empreinte sélectionnées ; il ne prévaut pas sur une révocation authentifiée ultérieure.

Le mode hors ligne ne peut pas découvrir une révocation jamais reçue, mais l'état de révocation fiable déjà conservé localement reste effectif. Utilisez [`vix install`](/docs/toolchain/commands/install/) pour acquérir explicitement le contenu verrouillé et [`vix update`](/docs/toolchain/commands/update/) pour résoudre une version de remplacement admissible selon l'exigence déclarée. Examinez la compatibilité des sources avant de construire avec une autre version. Le [contrat du cycle de vie du Registre](/docs/toolchain/registry/) distingue les publications dépréciées, retirées de la sélection et révoquées.

La sortie normale indique la compilation, l'édition de liens, le profil, la durée écoulée, un chemin publié en mode autonome ou un résultat à jour. La progression, le résumé et les diagnostics du compilateur peuvent emprunter des flux différents : la première construction autonome envoyait sa progression de compilation sur stderr et son résumé sur stdout ; la progression native du projet testé figurait sur stdout. N'analysez pas les lignes de durée destinées aux humains comme un protocole de construction. Dans un interpréteur de commandes ou une automatisation, utilisez le code de sortie du processus : zéro signifie que la commande a rapporté une réussite, non zéro qu'elle ne l'a pas fait. Les codes non nuls exacts varient selon le traitement des arguments, l'exécution du compilateur ou de l'éditeur de liens et les outils externes ; ne supposez pas une table universelle de codes pour tous les moteurs. `--quiet` masque la sortie ordinaire d'une réussite sans changer le code de sortie.

Une option publique invalide a été refusée avant la construction :

```console
$ vix build main.cpp --bogus
error[A0000]: Unknown build option: --bogus
  = help: Use: vix build --help
```

Voir [`error[A0000]`](/docs/diagnostics/A0000/) pour les diagnostics d'arguments. Un projet absent a produit [`error[R0000]`](/docs/diagnostics/R0000/) :

```console
$ vix build
error[R0000]: No native vix.toml or external CMake project was discovered.
```

La commande précédente a été lancée dans un répertoire vide. Un répertoire contenant à sa racine découverte `vix.toml` et `CMakeLists.txt` a produit [`error[R0000]`](/docs/diagnostics/R0000/) avec le message `Project contains both vix.toml and CMakeLists.txt; project authority is ambiguous.` La correction consiste à choisir un seul fichier faisant autorité sur le projet. Les fichiers sources absents, les chemins invalides ou les manifestes invalides échouent avant ou pendant la planification. Par exemple, un manifeste déclarant `sources = ["missing.cpp"]` pour un exécutable a produit [`error[B0000]`](/docs/diagnostics/B0000/) :

```console
$ vix build
error[B0000]: Native build failed
  = note: native project paths are invalid or missing
```

Le `vix.toml` local de cette commande contenait un projet valide de format 1 et une cible exécutable, mais aucun fichier `missing.cpp` ; créer le fichier ou corriger le chemin résout cet échec précis. L'omission du champ obligatoire `format` a produit [`error[B0000]`](/docs/diagnostics/B0000/) avec `required field is missing` en note. L'absence d'un en-tête C++ est signalée plus précisément. Les fichiers suivants ont été construits ensemble :

**vix.toml**

```toml
format = 1
[project]
name = "badheader"
[[targets]]
name = "app"
kind = "executable"
sources = ["main.cpp"]
```

**main.cpp**

```cpp
#include "absent.hpp"

int main()
{
    return 0;
}
```

**Terminal**

```console
$ vix build
Compiling app 0.01s
compilation terminated.
error[C1001]: absent.hpp: No such file or directory
  --> main.cpp:1:10
  |
1 | #include "absent.hpp"
  |          ^~~~~~~~~~~~
  = help: Check the reported header path and configured include directories.
```

La correction consiste à fournir l'en-tête ou à corriger le nom de l'inclusion et `[targets.includes]`. [`error[C1001]`](/docs/diagnostics/C1001/) est sélectionné lorsque les éléments du compilateur justifient cette classification. D'autres messages du compilateur peuvent revenir à [`error[C0000]`](/docs/diagnostics/C0000/). Une définition absente peut produire [`error[L1001]`](/docs/diagnostics/L1001/) si la sortie de l'éditeur de liens justifie cette classification. Vix conserve les emplacements dans les sources et la sortie des outils externes lorsqu'ils sont disponibles ; le libellé et la classification dépendent du compilateur et de l'éditeur de liens choisis. Voir le [guide des diagnostics](/docs/diagnostics/classification/) pour les identités de repli. Une compilation ou une édition de liens échouée ne crée pas de nouvel artefact de cible réussi. Vérifiez le code de sortie avant d'utiliser un ancien artefact.

## Code source

Les liens ci-dessous désignent les sources de la version antérieure de ce guide des commandes. L’historique des versions ci-dessus renvoie à l’implémentation publiée du moteur d’exécution géré de Vix 3.0.1.

- [BuildCommand.cpp: normalisation des arguments publics et répartition de la construction](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/BuildCommand.cpp)
- [AdvancedArgumentGroups.hpp: groupes d’arguments avancés](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/AdvancedArgumentGroups.hpp)
- [TomlParser.cpp: analyse des manifestes](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/TomlParser.cpp)
- [NativeDevelopmentRuntime.cpp: moteur d’exécution natif de développement](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeDevelopmentRuntime.cpp)
- [NativeBuildPlanner.cpp: Planification de la construction native](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeBuildPlanner.cpp)

## Documentation associée

- [Système de construction](/docs/toolchain/build-system/)
- [`vix.toml`](/docs/toolchain/manifests/vix-toml/)
- [Options globales de la CLI](/docs/toolchain/commands/global/)
- [`vix run`](/docs/toolchain/commands/run/)
- [Diagnostics](/docs/diagnostics/)
