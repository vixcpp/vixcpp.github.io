# `vix init`

`vix init` écrit un `vix.toml` natif minimal dans le répertoire courant. La commande adopte ce répertoire comme projet sans déplacer ni modifier les fichiers existants, et sans présumer de leur rôle. Contrairement à [`vix new`](/docs/toolchain/commands/new/), elle ne crée aucun fichier source initial et ne déduit aucune cible exécutable. Déclarez les cibles réelles après l'initialisation.

La source du CLI examinée correspond à la révision `076a8be52e91219d7ed5425770acf73f28750440` de Vix `3.0.0-dev`. Les exemples locaux ont utilisé l'installation distincte `vix 3.0.0-dev.127227c` sur Linux x86-64.

## Aide de la commande

`vix help init` et `vix init --help` affichent :

```text
Usage:
  vix init

Adopt the current directory without moving or guessing files.
```

La commande n'accepte aucun argument positionnel ni aucune option qui lui soit propre, à l'exception de `-h` et `--help`. Placez-vous dans le répertoire voulu avant de l'appeler. Les [options globales du CLI](/docs/toolchain/commands/global/) sont distinctes de son interface.

## Adopter un répertoire contenant des sources

Le répertoire isolé utilisé pour cet exemple s'appelait `existing`. Avant l'initialisation, il contenait :

```text
existing/
└── main.cpp
```

**main.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
    return vix::print("Hello, Vix!") ? 0 : 1;
}
```

Depuis ce répertoire, la commande a renvoyé 0 :

```console
$ vix init
Initialized native project: vix.toml
```

L'arborescence résultante contenait le fichier source d'origine et un nouveau manifeste :

```text
existing/
├── main.cpp
└── vix.toml
```

**vix.toml : fichier généré complet**

```toml
format = 1
targets = []

[project]
cxx-standard = 'c++20'
name = 'existing'
```

Le nom du projet correspond au dernier composant du répertoire courant. C++20 est sélectionné. La liste de cibles vide est intentionnelle : Vix ne suppose pas qu'un fichier existant constitue le point d'entrée d'un exécutable. Le fichier `main.cpp` d'origine n'a pas été modifié. À ce stade, `vix build` a renvoyé le code de sortie 2 :

```console
$ vix build
error[B0000]: Native build failed
  = note: native project has no buildable targets
```

[`error[B0000]`](/docs/diagnostics/B0000/) signale l'échec de la construction, et non de l'initialisation. Pour construire le fichier existant, remplacez `targets = []` par une déclaration de cible. Conserver les deux formes redéfinirait la clé TOML et ferait échouer l'analyse.

**vix.toml : fichier complet après modification**

```toml
format = 1

[project]
cxx-standard = 'c++20'
name = 'existing'

[[targets]]
name = "app"
kind = "executable"
sources = ["main.cpp"]
```

Le CLI installé a ensuite construit et exécuté la cible. Le mode silencieux exclut les durées de compilation variables de la transcription :

```console
$ vix build --quiet
$ vix run --quiet --diagnostics=off
Hello, Vix!
```

Le chemin `sources` de la cible est relatif à la racine du projet. `vix init` ne recherche ni `main()`, ni répertoires d'inclusion, ni tests, ni dépendances, ni relations entre cibles. Ajoutez ces déclarations conformément à la [référence de `vix.toml`](/docs/toolchain/manifests/vix-toml/) avant de compter sur la construction native.

## Contenu existant et autorité du projet

Un répertoire vide reçoit un manifeste de même forme, avec son propre nom. Les fichiers sources et autres fichiers existants restent en place. Un `vix.toml` existant n'est jamais remplacé ; une nouvelle initialisation renvoie une erreur. La présence de `CMakeLists.txt` bloque également l'initialisation, car l'ajout de `vix.toml` rendrait l'autorité du projet ambiguë. `vix init` ne migre ni ne traduit un projet CMake externe. Pour utiliser un tel projet, recourez à l'[intégration CMake externe](/docs/toolchain/commands/build/) sans ajouter de manifeste concurrent.

Un second appel dans l'exemple a renvoyé le code de sortie 1 :

```console
$ vix init
error[M0000]: Cannot initialize project: This directory already contains vix.toml
```

Le conflit de manifeste est signalé par [`error[M0000]`](/docs/diagnostics/M0000/). Dans un autre répertoire contenant `CMakeLists.txt`, le résultat observé était :

```console
$ vix init
error[M0000]: Cannot initialize project: CMake project authority already exists; initialization would be ambiguous
```

Un chemin positionnel supplémentaire constitue une erreur d'argument, avec le code de sortie 2 et [`error[A0000]`](/docs/diagnostics/A0000/) :

```console
$ vix init somewhere
error[A0000]: vix init takes no arguments; it adopts the current directory without rearranging files.
```

## Comportement du système de fichiers et effets des échecs

La commande ouvre le répertoire courant par le chemin de création protégé, vérifie les conflits entre fichiers faisant autorité et écrit `vix.toml` de manière exclusive. Elle ne suit pas un répertoire de projet qui est un lien symbolique. Le générateur tente de supprimer le fichier qu'il vient de créer si une étape ultérieure échoue, tout en laissant les fichiers sans rapport intacts. Des modifications concurrentes, des erreurs de stockage ou d'autorisation peuvent néanmoins nécessiter un examen ; une réussite ne constitue pas une transaction générale sur le système de fichiers. La simple création du manifeste n'exige ni Git, ni CMake, ni Ninja, ni connexion réseau, ni compilateur C++. La construction du projet obtenu exige un compilateur, un éditeur de liens et un SDK.

## Code de sortie et limites

L'initialisation réussie observée a renvoyé 0. Un conflit de manifeste ou d'autorité, ou un échec du système de fichiers a renvoyé 1 ; des arguments invalides ont renvoyé 2. La commande ne propose ni découverte des sources, ni déduction des cibles, ni sélection de modèle, ni option d'écrasement, ni chemin de destination positionnel. La liste de cibles vide rend les sources existantes visibles pour l'auteur du projet, mais elles ne peuvent pas être construites avant la modification du manifeste.

## Code source

- [InitCommand.cpp: invocation publique et diagnostics](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/InitCommand.cpp)
- [NewGenerator.cpp: manifeste généré à cible vide](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/new/NewGenerator.cpp)
- [Creation.cpp: accès contrôlé aux répertoires, écritures exclusives et nettoyage](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/new/Creation.cpp)

## Documentation associée

- [`vix new`](/docs/toolchain/commands/new/)
- [`vix build`](/docs/toolchain/commands/build/)
- [`vix run`](/docs/toolchain/commands/run/)
- [`vix.toml`](/docs/toolchain/manifests/vix-toml/)
- [Diagnostics](/docs/diagnostics/)
- [Entrées et sorties de Standard](/docs/standard/input-output/)
