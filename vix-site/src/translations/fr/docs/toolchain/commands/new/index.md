# `vix new`

`vix new <path>` crée un projet exécutable natif Vix C++20 minimal dans un répertoire nouveau ou vide. Le chemin obligatoire désigne la destination ; son dernier composant fournit le nom du projet et de la cible. La commande écrit un manifeste et un fichier source. Elle ne construit ni n'exécute le projet, ne résout aucun paquet et n'initialise pas Git. Utilisez [`vix init`](/docs/toolchain/commands/init/) pour adopter un répertoire existant sans créer de source initial.

La source du CLI examinée correspond à la révision `076a8be52e91219d7ed5425770acf73f28750440` de Vix `3.0.0-dev`. Les exemples locaux ont utilisé l'installation distincte `vix 3.0.0-dev.127227c` sur Linux x86-64.

## Aide et arguments

`vix help new` et `vix new --help` affichent :

```text
Usage:
  vix new <path>

Create a minimal native C++ project at the given path.

Arguments:
  <path>  New or empty destination directory

Examples:
  vix new hello
  vix new projects/hello
```

La commande accepte un seul chemin positionnel obligatoire et aucune option qui lui soit propre. Un chemin relatif est résolu depuis le répertoire courant de l'interpréteur de commandes ; un chemin absolu est également accepté. L'absence d'argument ou des arguments supplémentaires produisent le code de sortie 2. Les [options globales du CLI](/docs/toolchain/commands/global/) sont distinctes de cette syntaxe.

## Créer un projet

Dans un répertoire vide isolé, le CLI installé a produit :

```console
$ vix new hello
Created native C++ project hello
Next: open the project directory and run vix run
```

Les chemins générés étaient :

```text
hello/
├── vix.toml
└── src/
    └── main.cpp
```

**hello/vix.toml : fichier généré complet**

```toml
format = 1

[project]
cxx-standard = 'c++20'
name = 'hello'

[[targets]]
kind = 'executable'
name = 'hello'
sources = [ 'src/main.cpp' ]
```

**hello/src/main.cpp : fichier généré complet**

```cpp
#include <vix/Print.hpp>

int main()
{
  vix::print("Hello, world!");
  return 0;
}
```

Le fichier source généré est reproduit exactement, y compris son indentation de deux espaces et son retour inconditionnel. Dans le manifeste, `format = 1` sélectionne le schéma natif pris en charge ; `[project]` nomme le projet et choisit C++20 ; `[[targets]]` déclare un exécutable pouvant être lancé, construit à partir du fichier source généré. Aucun paquet, bibliothèque externe ou test n'est déclaré.

Dans le même environnement isolé, ces commandes ont réussi. Le mode silencieux évite d'inclure les durées de compilation variables dans la transcription :

```console
$ cd hello
$ vix build --quiet
$ vix run --quiet --diagnostics=off
Hello, world!
```

Le moteur de construction natif a produit la cible avec le compilateur C++, l'éditeur de liens et le SDK Vix installés. Ce projet n'exigeait ni CMake, ni Ninja, ni Git, ni accès réseau. `vix build` construit un artefact ; `vix run` le construit si nécessaire, puis l'exécute. Leurs pages détaillent les artefacts et le cache.

## Règles de destination

La destination peut ne pas exister ou être un répertoire vide. Les répertoires parents manquants peuvent être créés. Un répertoire non vide n'est ni fusionné ni écrasé. Le générateur valide le dernier composant du chemin comme nom de cible exécutable native : les lettres, chiffres, traits de soulignement, points, signes plus et traits d'union sont acceptés sous réserve des restrictions des cibles natives. Les noms réservés `all`, `clean`, `help` et `install` sont refusés. Le parcours du chemin utilise des descripteurs de répertoire natifs sans suivre les composants qui sont des liens symboliques. Un répertoire lié, un composant qui n'est pas un répertoire ou un nom non sûr entraîne un échec.

Lors de la création, les fichiers sont écrits exclusivement. En cas d'échec, la commande tente de supprimer les entrées qu'elle vient de créer tout en préservant les fichiers préexistants. Des accès concurrents, des erreurs d'autorisation ou de stockage peuvent néanmoins laisser des effets à examiner ; la commande ne constitue pas une transaction générale sur le système de fichiers. Après un échec, examinez la destination signalée avant de réessayer.

Réutiliser le répertoire `hello` non vide a renvoyé 1 sans modifier son contenu :

```console
$ vix new hello
error[R0000]: Cannot create project: Destination is not empty
```

L'enveloppe générale [`error[R0000]`](/docs/diagnostics/R0000/) indique la raison précise concernant la destination. Un dernier composant invalide a également renvoyé 1 :

```console
$ vix new 'bad name'
error[R0000]: Cannot create project: Destination basename cannot be used as a native executable target name
```

Dans aucun des deux cas la commande ne choisit silencieusement un autre nom de projet. Pour changer de nom, choisissez un autre dernier composant du chemin. La commande ne déduit pas l'organisation d'un répertoire existant et ne convertit pas un projet CMake.

## Fichiers générés et configuration ultérieure

`vix.toml` est la configuration de construction rédigée par l'utilisateur. `src/main.cpp` est un fichier source ordinaire, qui peut être modifié ou remplacé. Le moteur crée son propre état et ses artefacts lors de l'appel à `vix build` ou `vix run` ; ils ne font pas partie des fichiers initiaux de `vix new`. Ajoutez les cibles, sources, chemins d'inclusion, dépendances et inscriptions de tests à l'aide des champs réellement pris en charge par la [référence du manifeste](/docs/toolchain/manifests/vix-toml/). La création du projet réussit sans compilateur C++ ni SDK, car la compilation est une opération ultérieure ; la construction qui suit en a besoin.

## Code de sortie et limites

La création réussie observée a renvoyé 0 ; un appel invalide a renvoyé 2 ; un échec lié à la destination ou au système de fichiers a renvoyé 1. Le mode silencieux global masque la progression ordinaire, mais pas les erreurs. La commande examinée ne propose ni sélection de modèle, ni option de type de projet, ni option de forçage ou d'écrasement, ni mode CMake. `vix new` ne peut garantir qu'un autre processus ne modifiera pas les fichiers créés après son retour.

## Code source

- [NewCommand.cpp: invocation publique et nommage de la destination](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/NewCommand.cpp)
- [NewGenerator.cpp: manifeste généré et source initiale](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/new/NewGenerator.cpp)
- [Creation.cpp: parcours contrôlé des répertoires, écritures et nettoyage](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/new/Creation.cpp)

## Documentation associée

- [`vix init`](/docs/toolchain/commands/init/)
- [`vix build`](/docs/toolchain/commands/build/)
- [`vix run`](/docs/toolchain/commands/run/)
- [`vix.toml`](/docs/toolchain/manifests/vix-toml/)
- [Options globales de la CLI](/docs/toolchain/commands/global/)
- [Entrées et sorties de Standard](/docs/standard/input-output/)
