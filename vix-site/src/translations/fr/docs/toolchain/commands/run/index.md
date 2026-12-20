# `vix run` et exécution directe d'un fichier source

`vix run` construit si nécessaire un programme C++, puis l'exécute une fois. La commande accepte une cible de projet ou un fichier source `.cpp`. La forme directe `vix main.cpp` est la voie recommandée pour une source autonome.

```text
vix run [target|source.cpp] [options] [-- program-args...]
vix <source.cpp> [options] [-- program-args...]
```

Les commandes ci-dessous ont été exécutées sous Linux x86-64 avec `vix 3.0.0-dev.127227c` installé. Le dépôt Vix examiné correspond à `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6` et sa source CLI à `076a8be52e91219d7ed5425770acf73f28750440`. L'exécutable installé identifie une autre révision de développement. Les durées, clés de cache et chemins internes sont des observations, pas des contrats stables de sortie.

| Appel | Effet |
| --- | --- |
| `vix main.cpp` | Construire si nécessaire et exécuter un fichier source. |
| `vix run main.cpp` | Forme explicite de l'exécution autonome. |
| `vix run` | Découvrir et exécuter l'unique exécutable racine d'un projet. |
| `vix run app` | Sélectionner une cible exécutable et ses dépendances. |
| [`vix build main.cpp`](/docs/toolchain/commands/build/) | Construire et publier un exécutable sans le lancer. |

Les projets natifs `vix.toml` utilisent le moteur de construction Vix sur la voie Linux x86-64 qualifiée testée ici. Un compilateur C++, un éditeur de liens, un SDK compatible et des bibliothèques système restent nécessaires. Les projets CMake externes empruntent une voie d'intégration distincte.

<!-- version-history:managed-runtime:start -->
## Historique des versions

<p class="technical-scroll-hint">Faites défiler horizontalement pour voir toutes les colonnes.</p>
<div class="technical-table-scroll" role="region" aria-label="historique des versions de l'environnement d'exécution géré" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">Concerne</th><th scope="col"><a href="/docs/statuses/#behavior-status">État</a></th><th scope="col">Comportement observable</th><th scope="col">Limites restantes</th></tr></thead><tbody><tr><td>3.0.0</td><td>Constructions Linux natives et autonomes utilisant OpenSSL géré par le SDK</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Problème connu</span></td><td>Une construction pouvait omettre .vix-runtime lorsque les noms de fichiers du SDK différaient des SONAME ELF. L'exécutable pouvait ne pas se charger ou utiliser à la place une bibliothèque système disponible.</td><td>Le problème nécessitait une dépendance dynamique gérée ; il n'affectait pas toutes les constructions ni les bibliothèques statiques.</td></tr><tr><td>3.0.1</td><td>Publication de l'environnement d'exécution natif et autonome ELF sous Linux</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Résolu</span></td><td>La chaîne d'outils lit le SONAME de bibliothèque vérifié du SDK, publie les octets correspondants sous ce nom d'exécution et vérifie les identités SHA-256 et les reçus d'exécution, y compris pour les constructions en cache.</td><td>Le paquet doit accompagner l'exécutable lors d'un déplacement. La correction ne qualifie pas les bibliothèques système arbitraires et ne modifie pas les règles d'exécution hors de Linux.</td></tr></tbody></table></div>

Sources du comportement ci-dessus : [Vix 3.0.0](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/SdkUsage.cpp) · [Vix 3.0.1](https://github.com/vixcpp/cli/blob/484e4c92819ad6144dfcc9de8dbafb5b0845359a/src/project/native/SdkUsage.cpp). Les exemples d'exécution ailleurs sur cette page conservent les versions qu'ils indiquent.
<!-- version-history:managed-runtime:end -->

## Aide de la commande

`vix help run` et `vix run --help` ont affiché le même texte. Voici l'aide complète du CLI installé :

```console
$ vix run --help
Usage:
  vix run [target|source.cpp] [options] [-- program-args...]

Build if needed, then execute a C++ program once.

Arguments:
  [target]                  Project target to run
  [source.cpp]              Compile and run one source file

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
  -c, --compiler <args...> Compiler arguments for one source file
  -l, --linker <args...>   Linker arguments for one source file
  Groups end at another group or Vix option; use -c=<arg> for collisions.

Diagnostics:
  Recommended diagnostics are enabled by default in development when Vix controls compilation.
  --san                     ASan + UBSan
  --asan                    Detect memory-safety errors
  --ubsan                   Detect undefined behavior
  --tsan                    Detect data races
  --diagnostics=off         Disable automatic diagnostics
Examples:
  vix run
  vix run app -- --port 8080
  vix run src/main.cpp
  PORT=8080 vix src/main.cpp -- --port 8080
```

L'aide répertorie la syntaxe publique, tandis que les [options publiques](#public-options) précisent celles acceptées par chaque voie d'exécution.

## Exécuter un fichier source

Créez ce fichier dans un répertoire autrement vide :

**main.cpp**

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
$ vix main.cpp
Compiling main...
Compiling main 0.94s
Hello, Vix!
$ vix main.cpp
Hello, Vix!
$ vix run main.cpp
Hello, Vix!
```

Les trois appels ont renvoyé 0. Le premier a compilé ; les deux suivants ont réutilisé un exécutable en cache tout en lançant le programme. La progression de compilation a été envoyée sur stderr et le message sur stdout. Ce programme d'introduction ne propage pas l'échec éventuel de `vix::print()` ; vérifiez sa valeur de retour si la réussite de l'écriture compte. L'exécution directe n'a pas créé `./main` : le répertoire source ne contenait toujours que `main.cpp`. Les artefacts du cache sont internes, pas des fichiers de distribution. Un chemin source explicite peut désigner un fichier d'un autre répertoire ; le répertoire de travail à l'exécution reste par défaut celui de l'appel dans l'interpréteur de commandes.

```console
$ vix build main.cpp
Compiling main...
Compiling main 0.76s
Finished debug build in 0.80s
Output ./main
```

Cet appel distinct de build a publié `./main` sans l'exécuter.

## Arguments du programme

Tout ce qui suit `--` est transmis au programme, même si un jeton ressemble à une option Vix. L'interpréteur de commandes effectue d'abord les substitutions et le traitement des guillemets. [`vix::Arguments`](/docs/standard/arguments/) emprunte le stockage des arguments de `main`. L'itération exclut le nom du programme, exposé séparément par `program()` ; son chemin interne d'exécutable n'est pas un nom de fichier source stable.

**main.cpp**

```cpp
#include <vix/Args.hpp>
#include <vix/Print.hpp>

int main(int argc, char **argv)
{
    const auto arguments = vix::args(argc, argv);
    for (auto argument : arguments)
    {
        if (!vix::print(argument))
        {
            return 1;
        }
    }
    return 0;
}
```

**Terminal**

```console
$ vix main.cpp -- hello world
Compiling main...
Compiling main 1.35s
hello
world
$ vix main.cpp -- "two words" "" --release
two words

--release
```

La seconde commande a transmis trois arguments dans l'ordre ; la chaîne vide a produit une ligne vide. `--release` était un argument de l'application. Sans `--`, un second jeton positionnel a échoué avec [error[A0000]](/docs/diagnostics/A0000/) et `Run accepts one target or source file; pass program arguments after --.`

## Exécuter un projet natif

Vix découvre le `vix.toml` ou `CMakeLists.txt` le plus proche en remontant depuis le répertoire sélectionné. Les deux marqueurs à une même racine rendent l'autorité du projet ambiguë. Les sources doivent être énumérées explicitement dans un manifeste natif.

**Fichiers du projet**

```text
sample/
├── vix.toml
└── src/
    └── main.cpp
```

**vix.toml**

```toml
format = 1

[project]
name = "sample"
cxx-standard = "c++20"

[[targets]]
name = "app"
kind = "executable"
sources = ["src/main.cpp"]
```

**src/main.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
    return vix::print("Native run") ? 0 : 1;
}
```

**Terminal**

```console
$ vix run
Compiling app...
Compiling app 0.81s
Linking app 0.09s
Native run
$ vix run
Native run
$ vix run app
Native run
```

Le premier appel a construit l'unique exécutable ; les autres l'ont réutilisé. Run natif utilise par défaut la racine du projet comme répertoire de travail à l'exécution. L'artefact se trouvait sous un répertoire `.vix/build/<context>/backend/` propre à la configuration. Le nom du contexte est interne et ne doit pas être inscrit en dur. Run construit toutes les dépendances de la cible sélectionnée. [`vix build`](/docs/toolchain/commands/build/) détaille son état de construction.

L'exécution d'un projet natif construit avec le moteur Vix avant de lancer la cible sélectionnée. Les projets natifs ordinaires sur la voie Linux qualifiée n'exigent ni CMake ni Ninja. Les projets CMake externes utilisent une voie de compatibilité distincte avec leurs propres outils requis.

### Plusieurs exécutables et sélection de cible

Si le projet possède deux exécutables racines, Run exige un nom de cible :

**vix.toml**

```toml
format = 1

[project]
name = "multi"

[[targets]]
name = "one"
kind = "executable"
sources = ["one.cpp"]

[[targets]]
name = "two"
kind = "executable"
sources = ["two.cpp"]
```

**one.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
    return vix::print("one") ? 0 : 1;
}
```

**two.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
    return vix::print("two") ? 0 : 1;
}
```

**Terminal**

```console
$ vix run
error[R0000]: Native run failed
  = note: native Run requires one unambiguous root executable target
$ vix run two
Compiling two...
Compiling two 0.81s
Linking two 0.10s
two
```

L'appel sans sélection a renvoyé 2 et n'a rien lancé ; l'appel nommé a renvoyé 0. Un projet ne contenant qu'une bibliothèque statique a également renvoyé 2 avec cette note. La sélection de sa bibliothèque par son nom a produit [error[R0000]](/docs/diagnostics/R0000/) avec `selected native target is not an executable: lib`. Les noms inconnus échouent avant le lancement.

### Un exécutable utilisant une bibliothèque du projet

`[targets.uses]` relie les cibles du projet. Cette configuration a construit une bibliothèque statique avant de lier et lancer `app` :

**vix.toml**

```toml
format = 1

[project]
name = "dependency"

[[targets]]
name = "values"
kind = "static"
sources = ["src/value.cpp"]
[targets.includes]
public = ["include"]

[[targets]]
name = "app"
kind = "executable"
sources = ["src/main.cpp"]
[targets.uses]
private = ["values"]
```

**include/value.hpp**

```cpp
#pragma once

int value();
```

**src/value.cpp**

```cpp
#include "value.hpp"

int value()
{
    return 42;
}
```

**src/main.cpp**

```cpp
#include <vix/Print.hpp>
#include "value.hpp"

int main()
{
    return vix::print(value()) ? 0 : 1;
}
```

**Terminal**

```console
$ vix run
Compiling app...
Compiling values...
Linking values...
Compiling app 1.20s
Compiling values 0.04s
Linking values 0.12s
Linking app 0.12s
42
$ vix run
42
```

L'état observé comprenait `backend/libvalues.a` et `backend/app`. Modifier `include/value.hpp` a relancé la compilation et l'édition de liens des deux cibles avant l'affichage de `42`. Les changements qui n'affectent pas les entrées de compilation ou d'édition de liens n'impliquent pas nécessairement une reconstruction.

Le manifeste prend en charge les dépendances de paquets Git et Registre et `package-uses`. Le CLI Vix 3.0.1 publié vérifie le graphe verrouillé des paquets et peut transmettre les utilisations de paquets natifs à la voie du moteur Linux x86-64 ; une exportation `cmake-config` explicitement utilisée sélectionne le moteur de compatibilité. Les utilisations locales des cibles du projet dans les exemples ci-dessus ont été vérifiées avec la révision de développement indiquée. Aucun appel de paquet acquis par le réseau n'a été exécuté pour ces exemples. Consultez [le manifeste](/docs/toolchain/manifests/vix-toml/) et le [guide des dépendances](/docs/toolchain/dependencies/).

## Flux standards et redirections par l'interpréteur de commandes

L'interpréteur de commandes interprète `<`, `>`, `>>`, `2>` et `|` avant de lancer Vix. Le processus enfant lit stdin et écrit stdout et stderr. Vix observe et transmet la sortie ; la progression d'une compilation initiale et les diagnostics de la chaîne d'outils peuvent aussi atteindre stderr. Redirigez les flux séparément si un script doit distinguer les données de l'application des messages de construction.

[`vix::input<int>()`](/docs/standard/input-output/) renvoie `Result<int>`. Ce programme affiche un entier lu en entrée :

**main.cpp**

```cpp
#include <vix/Input.hpp>
#include <vix/Print.hpp>

int main()
{
    auto value = vix::input<int>();
    if (!value)
    {
        return 1;
    }
    return vix::print(value.value()) ? 0 : 2;
}
```

**Terminal**

```console
$ printf '42\n' | vix main.cpp
Compiling main...
Compiling main 1.69s
42
$ printf '73\n' > input.txt
$ vix main.cpp < input.txt > output.txt
$ cat output.txt
73
$ printf '84\n' | vix main.cpp
84
```

Le premier appel a compilé ; les suivants ont réutilisé l'artefact. `input.txt` et `output.txt` contenaient chacun `73` suivi d'une nouvelle ligne. Un appel sur un terminal interactif avec `99` saisi s'est achevé en affichant `99` ; l'écho du terminal montrait aussi la saisie. Avec stdin vide, le programme a renvoyé 1 et stderr a affiché `program exited with status 1`.

Pour le programme qui affiche un message, `vix main.cpp > output.txt` a écrit une ligne, `vix main.cpp >> output.txt` en a ajouté une autre et `vix main.cpp | cat` a affiché le message. L'interpréteur de commandes crée ou tronque la destination de `>` avant toute exécution de Vix. Ne redirigez pas la sortie vers un fichier que le programme doit encore lire.

Cet exemple écrit sur les deux flux de l'application :

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <cstdio>

int main()
{
    if (!vix::print("out"))
    {
        return 1;
    }
    return std::fputs("err\n", stderr) < 0 ? 2 : 0;
}
```

**Terminal**

```console
$ vix main.cpp > out.txt 2> err.txt
$ cat out.txt
out
$ cat err.txt
Compiling main...
Compiling main 1.14s
err
$ vix main.cpp > combined.txt 2>&1
$ cat combined.txt
err
out
```

Les deux appels ont renvoyé 0. Le second réutilisait le cache et sa sortie combinée ne comprenait aucune progression de compilation. Dans cette capture fusionnée, `err` précédait `out` malgré l'ordre des instructions du code : les tampons de sortie C et Vix influencent l'ordre. Le lanceur POSIX capture et transmet la sortie par blocs et peut filtrer ou classifier les échecs ; une exécution transparente octet pour octet n'est pas établie pour tous les modes de terminal ou sorties diagnostiques. Les flux binaires et les autres hôtes n'ont pas été qualifiés exhaustivement ici.

## Répertoire de travail et environnement

Le répertoire de l'interpréteur de commandes détermine les chemins sources relatifs autonomes et le répertoire de travail par défaut d'un programme autonome. Pour un projet natif, le répertoire de travail par défaut est la racine du projet. `--dir` sélectionne la découverte du projet ; `--cwd` sélectionne un répertoire de travail existant pour le processus enfant. Un `--cwd` relatif est fondé sur la racine du projet en mode projet et sur le répertoire d'appel en mode autonome. Les répertoires de construction et de cache ne sont pas des répertoires de travail par défaut.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <filesystem>

int main()
{
    return vix::print(std::filesystem::current_path().filename().string()) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
Compiling main...
Compiling main 1.20s
cwd
$ mkdir runtime
$ vix main.cpp --cwd runtime
runtime
```

La source se trouvait dans un répertoire nommé `cwd`. Depuis un autre répertoire, l'appel par son chemin absolu affichait le nom du répertoire d'appel ; un `--cwd` absolu désignant `runtime` affichait `runtime`. Un répertoire d'exécution inexistant a renvoyé 2 avec [error[R0000]](/docs/diagnostics/R0000/). L'exécution d'un projet depuis ailleurs avec `--dir` a sélectionné ce projet ; un `--cwd runtime` relatif était vérifié sous sa racine.

Le projet natif suivant a été lancé depuis son répertoire parent. Il illustre la sélection du projet, un répertoire d'exécution relatif, une modification de l'environnement et un argument de programme commençant par `--` :

**project/vix.toml**

```toml
format = 1
[project]
name = "context"
[[targets]]
name = "app"
kind = "executable"
sources = ["main.cpp"]
```

**project/main.cpp**

```cpp
#include <vix/Args.hpp>
#include <vix/Print.hpp>
#include <cstdlib>
#include <filesystem>

int main(int argc, char **argv)
{
    const auto arguments = vix::args(argc, argv);
    const char *value = std::getenv("VIX_RUN_DOC_VALUE");
    return vix::print(std::filesystem::current_path().filename().string(),
                      arguments.empty() ? "none" : arguments[0],
                      value ? value : "unset") ? 0 : 1;
}
```

**Terminal**

```console
$ vix run app --dir project --cwd runtime --env VIX_RUN_DOC_VALUE=child -- --release
Compiling app...
Compiling app 1.19s
Linking app 0.09s
runtime --release child
```

L'appel a renvoyé 0. `--dir` a sélectionné le projet natif ; `--cwd runtime` a sélectionné son répertoire existant `project/runtime` ; `--release` après le séparateur est parvenu au programme plutôt que de choisir la construction de publication. Le chemin relatif `project` désigne le projet natif sélectionné depuis son parent.

L'environnement de l'interpréteur de commandes est hérité. `--env KEY=VALUE` remplace une valeur pour un appel, admet une valeur vide et applique les affectations répétées dans l'ordre. L'absence de `=` ou une clé vide échoue avec [error[A0000]](/docs/diagnostics/A0000/). Cet exemple utilise une fonction standard de l'environnement C ; aucune fonction Vix Standard d'accès à l'environnement n'a été établie pour cette page :

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <cstdlib>

int main()
{
    const char *value = std::getenv("VIX_RUN_DOC_VALUE");
    return vix::print(value ? value : "unset") ? 0 : 1;
}
```

**Terminal**

```console
$ VIX_RUN_DOC_VALUE=parent vix main.cpp
parent
$ VIX_RUN_DOC_VALUE=parent vix main.cpp --env VIX_RUN_DOC_VALUE=child
child
$ VIX_RUN_DOC_VALUE=parent vix main.cpp --env VIX_RUN_DOC_VALUE=

```

Les trois appels ont renvoyé 0 ; le dernier a produit une ligne vide. Affecter d'abord `first` puis `last` à la même clé a affiché `last`. La commande examinée applique les remplacements dans son propre processus avant la compilation et le lancement. Un appel contrôlé `--env CXX=<compiler wrapper>` a invoqué ce programme enveloppe pendant la compilation ; les remplacements peuvent donc également affecter les sous-processus de construction. Ils ne modifient pas l'interpréteur de commandes parent. Évitez de placer des secrets dans des journaux de commandes partageables.

## Construction, réutilisation et publication

Run autonome calcule une empreinte à partir de la source et des en-têtes pertinents, des entrées du compilateur et du SDK, du mode choisi et des arguments de construction explicites. Un résultat en cache évite la compilation, mais lance toujours le programme. Les constructions natives valident leur propre état des sources, en-têtes, commandes, chaîne d'outils et artefacts. CMake externe utilise son propre état. Ces mécanismes diffèrent ; un ancien artefact ne prouve pas la réussite d'une nouvelle construction.

Un appel à chaud exécute toujours le programme sans nouvelle compilation. Modifier une source, un en-tête inclus ou un argument de compilateur transmis invalide le cache autonome testé. Les constructions natives valident leur propre graphe de dépendances ; les projets CMake externes utilisent l'état de CMake. La réutilisation du cache ne prouve jamais qu'un ancien artefact représente une nouvelle construction échouée.

`-r` et `--release` sélectionnent la construction de publication. La source affichant un message a été recompilée avec `--release` (`Compiling main 0.79s`) et a affiché le même message. Le projet natif a été compilé et lié de nouveau (`Compiling app 0.69s`, `Linking app 0.07s`). Le planificateur Linux examiné utilise des informations de débogage en développement et l'optimisation en publication. La publication dispose d'un contexte de construction distinct et n'active pas automatiquement l'assainisseur de développement sans demande explicite. Ces réglages ne garantissent ni vitesse, ni taille de binaire, ni absence de défauts particulières.

## Arguments du compilateur, de l'éditeur de liens et de CMake

`-c, --compiler` et `-l, --linker` transmettent des arguments pour une source autonome. Un groupe se termine devant un autre groupe, une option Vix reconnue ou `--`. Les formes liées comme `-c=-DVALUE=8` transmettent les jetons susceptibles d'entrer en conflit. Les groupes répétés conservent leur ordre. Les réglages des projets natifs appartiennent aux champs de `vix.toml` pris en charge ; les projets natifs et CMake externes refusent la transmission d'arguments du compilateur ou de l'éditeur de liens avec [error[R0000]](/docs/diagnostics/R0000/). `-m, --cmake` s'applique uniquement à un projet CMake externe existant.

**main.cpp**

```cpp
#include <vix/Print.hpp>

#ifndef VALUE
#define VALUE 0
#endif

int main()
{
    return vix::print(VALUE) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp -c -DVALUE=7
Compiling main...
Compiling main 0.95s
7
$ vix main.cpp -c=-DVALUE=8
Compiling main...
Compiling main 1.14s
8
```

`-l=-Wl,--build-id=none` a également compilé et lancé la source affichant un message avec la chaîne d'outils GNU testée. Répéter `-c=-DVALUE=1 -c=-DVALUE=9` a affiché `9` avec un avertissement de redéfinition du compilateur ; ce résultat suit le traitement des arguments par le compilateur choisi et ne garantit aucune priorité des macros par Vix. `-c --release` a échoué avec [error[A0000]](/docs/diagnostics/A0000/) car le groupe n'avait pas de valeur. Tout ce qui suit `--` est transmis au programme.

## Projets CMake externes

Un `CMakeLists.txt` existant constitue une autorité de projet distincte. Vix le configure et le construit avec CMake et le moteur sélectionné, résout une cible exécutable puis lance son artefact. `-m, --cmake` transmet les arguments de configuration dans l'ordre. Cette voie exige des outils CMake externes ; le développement natif ordinaire sur le moteur testé n'en a pas besoin.

**CMakeLists.txt**

```cmake
cmake_minimum_required(VERSION 3.20)
project(sample LANGUAGES CXX)
add_executable(sample main.cpp)
target_compile_features(sample PRIVATE cxx_std_20)
```

**main.cpp**

```cpp
#include <cstdio>

int main()
{
    std::puts("External run");
    return 0;
}
```

**Terminal**

```console
$ vix run
Compiling sample
Linking sample
External run
$ vix run sample
External run
```

Le premier appel a construit et lancé l'unique cible ; le suivant l'a réutilisée. L'exécutable observé se trouvait sous `.vix/build/<context>/backend/sample`, possédé par Vix, où `<context>` représente le répertoire propre à la configuration et non un chemin littéral. `vix run sample -m=-DDEMO=ON` a reconfiguré, compilé, lié et affiché `External run`. `vix run sample --asan` a échoué avec le code 2 et [error[R0000]](/docs/diagnostics/R0000/) : les projets CMake externes arbitraires doivent configurer leur propre instrumentation. Un répertoire doté des deux marqueurs de projet échoue lors de la découverte de l'autorité. Voir la [construction CMake](/docs/toolchain/commands/build/#external-cmake-projects).

## Diagnostics à l'exécution

En développement, Run sélectionne par défaut AddressSanitizer et UndefinedBehaviorSanitizer ensemble pour les projets autonomes et natifs dont Vix contrôle la compilation sur la voie non Windows examinée. La publication et CMake externe n'utilisent aucune instrumentation sélectionnée par Vix par défaut. `--san`, `--asan`, `--ubsan` et `--tsan` demandent chacun un mode explicite ; `--diagnostics=off` n'en demande aucun. Une seule demande est acceptée. Windows n'active aucun assainisseur automatiquement ; les modes explicites exigent un compilateur GCC ou Clang et un environnement d'exécution compatibles.

L'instrumentation modifie le programme compilé. La classification intervient après l'exécution et exige des éléments probants. Une construction instrumentée réussie ne démontre pas un défaut à l'exécution. `vix run` peut classifier certains résultats d'assainisseurs lorsque l'environnement d'exécution sélectionné fournit assez d'éléments. Le [guide de classification des diagnostics](/docs/diagnostics/classification/) explique les éléments requis pour des identités telles que [l'accès par pointeur nul](/docs/diagnostics/R1001/), [l'utilisation après libération](/docs/diagnostics/R1004/), [le dépassement d'entier signé](/docs/diagnostics/R2001/) et [la condition de concurrence](/docs/diagnostics/R3001/). D'autres résultats peuvent rester une sortie brute de l'outil ou un rapport général de fin du processus. Une exécution instrumentée réussie ne prouve pas l'absence de défauts sur tous les chemins d'exécution.

## Échecs et codes de sortie

### Validation des paquets verrouillés

Pour un projet natif, `vix run` doit préparer un exécutable constructible avant de lancer le programme. Une publication du Registre verrouillée puis révoquée dans les métadonnées authentifiées peut arrêter cette préparation même si le contenu du paquet est en cache. La voie Run produit [`error[R0000]`](/docs/diagnostics/R0000/) avec la raison sous-jacente du paquet ; aucun processus de l'application n'est lancé. Une fin normale de l'application avec un code non nul a un autre sens et ne doit pas être interprétée comme une révocation du paquet.

L'acquisition en ligne peut apprendre un nouvel état du cycle de vie du Registre. Le mode hors ligne ne peut pas apprendre une révocation jamais reçue, mais l'état de révocation local authentifié déjà connu reste appliqué. Résolvez une version de remplacement appropriée avec [`vix update`](/docs/toolchain/commands/update/) et consultez la [référence du cycle de vie du Registre](/docs/toolchain/registry/). L'exécution directe d'une source autonome ne possède aucun verrou de paquets du projet à valider.

Les arguments, la découverte, la sélection de cible, la compilation, l'édition de liens, le lancement et le programme lui-même peuvent échouer à des étapes différentes. Un interpréteur de commandes peut consulter `$?` immédiatement après Run. Un code de sortie non nul de l'application n'indique pas en soi une erreur d'implémentation de Vix ; les outils externes de construction et les signaux ne partagent pas une table universelle de codes.

**broken.cpp : volontairement invalide**

```cpp
int main()
{
    return missing;
}
```

**Terminal**

```console
$ vix broken.cpp --diagnostics=off
Compiling broken 0.01s
error[C1002]: ‘missing’ was not declared in this scope
  --> broken.cpp:3:12
  |
3 |     return missing;
  |            ^~~~~~~
  = help: Check the identifier's spelling, declaration, and scope.
```

La commande a renvoyé 1 avant le lancement. L'emplacement correspond à la source formatée. Déclarez l'identifiant voulu pour corriger le diagnostic du compilateur [error[C1002]](/docs/diagnostics/C1002/). Un échec de l'édition de liens arrête également l'exécution et peut laisser un ancien état ; vérifiez le code de sortie actuel avant d'utiliser un artefact.

**exit.cpp**

```cpp
int main()
{
    return 7;
}
```

**Terminal**

```console
$ vix exit.cpp --diagnostics=off
Compiling exit 0.06s
program exited with status 7
```

Run a renvoyé 7 ; le programme n'a produit aucune sortie stdout. Un stdin vide dans l'exemple Input a renvoyé 1 avec `program exited with status 1`. Un fichier `.cpp` absent a échoué avant la compilation avec [error[R0000]](/docs/diagnostics/R0000/). Les options invalides et les demandes de diagnostics incompatibles ont renvoyé 2 avec [error[A0000]](/docs/diagnostics/A0000/). Les cibles natives invalides ont aussi renvoyé 2, avec un message de sélection du projet. Le lanceur POSIX examiné signale l'annulation observée par SIGINT avec 130 ; une application qui renvoie elle-même 130 ne prouve pas une interruption. Le nettoyage après interruption a été inspecté dans la source, mais n'a pas été provoqué manuellement pour cette page.

Lors d'un appel réutilisant le cache, l'interpréteur de commandes exposait directement le code de sortie du programme :

```console
$ vix exit.cpp --diagnostics=off
program exited with status 7
$ echo $?
7
```

## Sortie et détails

Un premier appel autonome ordinaire envoyait la progression de compilation sur stderr et le message sur stdout. Les appels ordinaires à chaud et silencieux n'affichaient que le message. Un appel à chaud avec `--verbose` indiquait `script strategy: direct` et `rebuild reason: cache hit` sur stderr tout en préservant la sortie du programme. Les chemins exacts du cache sont internes et omis. Combiner `--verbose` et `--quiet` échoue avant le lancement.

Le premier appel ordinaire du projet natif affichait la progression de compilation et d'édition de liens sur stderr ; les appels ordinaires, silencieux et détaillés à chaud n'avaient aucun nouveau travail de construction dans cette expérience. L'adaptateur CMake externe affichait `Compiling sample` et `Linking sample` lors de son premier appel ; un appel à chaud silencieux n'affichait que `External run`. Le mode silencieux réduit les messages de la chaîne d'outils, pas la sortie de l'application ni les diagnostics obligatoires. Il faut distinguer les sorties du compilateur, de l'éditeur de liens, des diagnostics d'exécution et du programme selon leur phase et leur flux, sans se fier uniquement à leur texte.

## Options publiques

| Option | S'applique à | Détails |
| --- | --- | --- |
| `-d`, `--dir <path>` | Projets | [Répertoire](#directory-d-dir) |
| `-r`, `--release` | Tous les modes | [Publication](#release-r-release) |
| `--cwd <path>` | Tous les modes | [Répertoire d'exécution](#runtime-directory-cwd) |
| `--env <KEY=VALUE>` | Tous les modes | [Environnement](#environment-env) |
| `--verbose` | Tous les modes | [Détails](#verbose-verbose) |
| `-q`, `--quiet` | Tous les modes | [Mode silencieux](#quiet-q-quiet) |
| `-h`, `--help` | Commande | [Aide](#help-h-help) |
| `-m`, `--cmake <args...>` | CMake externe | [Arguments CMake](#cmake-arguments-m-cmake) |
| `-c`, `--compiler <args...>` | Un `.cpp` | [Arguments du compilateur](#compiler-arguments-c-compiler) |
| `-l`, `--linker <args...>` | Un `.cpp` | [Arguments de l'éditeur de liens](#linker-arguments-l-linker) |
| `--san`, `--asan`, `--ubsan`, `--tsan` | Autonome et natif | [Modes diagnostiques](#diagnostic-modes) |
| `--diagnostics=off` | Autonome et natif ; désactivé par défaut en CMake externe | [Désactiver les diagnostics automatiques](#disable-automatic-diagnostics) |

### Répertoire : `-d`, `--dir`

`-d path`, `--dir path` ou `--dir=path` sélectionne la découverte du projet, pas le répertoire de travail du processus enfant. Un appel depuis un autre répertoire avec `--dir` a sélectionné le projet localement. Les valeurs absentes échouent avec [error[A0000]](/docs/diagnostics/A0000/) ; l'absence de projet à l'emplacement sélectionné échoue avec [error[R0000]](/docs/diagnostics/R0000/).

### Publication : `-r`, `--release`

Les deux formes sélectionnent la construction de publication avant l'exécution et une configuration de construction effective distincte. Elles n'affectent pas les arguments du programme après `--`. L'instrumentation automatique de développement est désactivée en publication, sauf si un mode explicite pris en charge est demandé.

### Répertoire d'exécution : `--cwd`

`--cwd path` ou `--cwd=path` sélectionne un répertoire de travail existant, résolu par rapport à la racine du projet en mode projet et au répertoire d'appel en mode autonome. Un répertoire invalide échoue avant le lancement avec [error[R0000]](/docs/diagnostics/R0000/). Cela ne change ni la découverte des sources ni celle du manifeste.

### Environnement : `--env`

`--env KEY=VALUE` ou `--env=KEY=VALUE` remplace une valeur héritée. Les valeurs vides fonctionnent ; l'absence de `=` ou une clé vide échoue. Les affectations répétées sont appliquées dans l'ordre. Comme l'implémentation les définit avant la construction, un sous-processus du compilateur peut également les observer.

### Détails : `--verbose`

Ajoute les informations de construction et de cache lorsqu'elles sont disponibles, sans masquer la sortie du programme. Cette option ne peut pas être combinée avec le mode silencieux. Les journaux peuvent contenir des chemins d'outils ou des informations issues de l'environnement ; examinez-les avant de les partager. Un appel natif à chaud peut n'avoir aucune activité supplémentaire à rapporter.

### Mode silencieux : `-q`, `--quiet`

Réduit les messages de la chaîne d'outils sans supprimer la sortie du programme ni les diagnostics obligatoires. L'option ne peut pas être combinée avec le mode détaillé et construit quand même les artefacts périmés.

### Aide : `-h`, `--help`

Affiche l'aide publique sur stdout et renvoie 0 sans construire ni exécuter. `vix help run` a affiché le même texte localement.

### Arguments CMake : `-m`, `--cmake`

Transmet les jetons de configuration dans l'ordre à un projet CMake externe existant. `-m=-DKEY=VALUE` et `--cmake -DKEY=VALUE` sont acceptés ; les groupes peuvent être répétés. L'option est refusée pour les manifestes natifs et les sources autonomes et ne sélectionne pas de cible exécutable.

### Arguments du compilateur : `-c`, `--compiler`

Pour une source autonome, transmet les jetons au compilateur par groupes, par formes liées ou répétées. Par exemple, `-c -DVALUE=7` et `-c=-DVALUE=8`. Le normaliseur public accepte aussi `--compiler-arg=<token>` pour un seul jeton. Les projets refusent cette option. Les groupes vides échouent avant la construction.

### Arguments de l'éditeur de liens : `-l`, `--linker`

Pour une source autonome, transmet les jetons à l'éditeur de liens selon les mêmes règles de groupe. `--linker-arg=<token>` est accepté pour un seul jeton. Les projets refusent cette option. Le sens des options transmises dépend de la chaîne d'outils externe choisie.

### Modes diagnostiques

`--san` sélectionne ASan et UBSan ensemble ; `--asan`, `--ubsan` et `--tsan` sélectionnent chacun une instrumentation nommée. Une seule demande diagnostique peut apparaître, même si la même option est répétée. Les modes explicites s'appliquent aux constructions autonomes et natives contrôlées par Vix, pas aux projets CMake externes arbitraires. La compatibilité du compilateur et de l'environnement d'exécution varie selon la plateforme.

### Désactiver les diagnostics automatiques

`--diagnostics=off` ne sélectionne aucune instrumentation Vix pour cet appel, remplaçant le réglage de développement par défaut. L'option ne peut pas être combinée avec un mode explicite. Elle ne désactive ni les diagnostics du compilateur, ni les erreurs d'arguments, ni la sortie stderr de l'application. CMake externe n'active déjà aucune instrumentation Vix par défaut.

Le normaliseur public refuse les anciennes options de l'analyseur ou les options internes absentes de l'aide, notamment `--watch` et `--preset` ; la présence de branches dans l'analyseur n'établit pas de contrat public pour Run. [`vix dev`](/docs/toolchain/commands/dev/) assure la surveillance. Run accepte une cible ou une source ; l'entrée autonome de format 1 exige `.cpp`, et les binaires arbitraires ne sont pas des cibles de projet.

<a id="source-at-the-documented-revision"></a>

## Code source

Les liens ci-dessous désignent les sources de la version antérieure de ce guide des commandes. L’historique des versions ci-dessus renvoie à l’implémentation publiée du moteur d’exécution géré de Vix 3.0.1.

- [RunCommand.cpp: normalisation, répartition et aide publiques](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/RunCommand.cpp)
- [RunFlow.cpp: analyse des options et présentation du code de sortie](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/run/RunFlow.cpp)
- [RunScript.cpp: construction autonome et cache](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/run/RunScript.cpp)
- [RunProcess.cpp: exécution du processus enfant et observation des flux](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/run/RunProcess.cpp)
- [RunDetail.hpp: plans d’exécution et état de l’exécution](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/commands/run/RunDetail.hpp)
- [DiagnosticMode.hpp: priorité des demandes de diagnostic](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/commands/DiagnosticMode.hpp)
- [NativeDevelopmentRuntime.cpp: construction et exécution des cibles natives](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeDevelopmentRuntime.cpp)
- [ProjectDiscovery.cpp: découverte de l’autorité du projet](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/ProjectDiscovery.cpp)
- [TargetSelection.cpp: sélection des cibles exécutables](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/TargetSelection.cpp)

## Documentation associée

- [`vix build`](/docs/toolchain/commands/build/)
- [`vix dev`](/docs/toolchain/commands/dev/)
- [Options globales de la CLI](/docs/toolchain/commands/global/)
- [Système de construction](/docs/toolchain/build-system/)
- [`vix.toml`](/docs/toolchain/manifests/vix-toml/)
- [Dépendances](/docs/toolchain/dependencies/)
- [Diagnostics](/docs/diagnostics/)
- [Entrées et sorties de Standard](/docs/standard/input-output/)
- [Arguments de Standard](/docs/standard/arguments/)
