# `vix fmt`

`vix fmt [file|directory] [options]` formate les fichiers sources et les en-têtes C++ sélectionnés. Vix découvre les entrées et applique des mises à jour de fichiers protégées ; il confie les choix de formatage à un moteur `clang-format` 18.x installé. La commande ne compile pas les sources, ne trie pas les inclusions et ne modifie pas la configuration du projet. Utilisez `--check` pour repérer les différences sans écrire.

La source du CLI examinée correspond à la révision `076a8be52e91219d7ed5425770acf73f28750440` de Vix `3.0.0-dev`. Les exemples locaux ont utilisé `vix 3.0.0-dev.127227c` et Ubuntu clang-format 18.1.3 sur Linux x86-64.

## Aide de la commande

`vix help fmt` et `vix fmt --help` affichent :

```text
Usage:
  vix fmt [file|directory] [options]

Format owned C++ sources, or select a file or directory explicitly.
Uses clang-format 18.x without changing include order or project configuration.

Options:
  -d, --dir <path>  Resolve the project and relative selection here
  --check           Report formatting differences without writing
  --verbose         Show backend version and each file result
  -q, --quiet       Hide progress and summaries, not failures
  -h, --help        Show this help

Examples:
  vix fmt
  vix fmt main.cpp
  vix fmt src/ --check

Exit status: 0 success, 1 check differences, 2 operational or partial failure.
```

## Formater un fichier

L'entrée volontairement mal formatée ci-dessous fait exception au style C++ habituel de cette documentation.

**main.cpp : avant**

```cpp
#include <vix/Print.hpp>
int main(){vix::print("Hello");return 0;}
```

Dans un répertoire isolé, `--check` a laissé les octets inchangés et renvoyé le code de sortie 1 :

```console
$ vix fmt main.cpp --check
Requires formatting: "main.cpp"
0 formatted, 0 unchanged, 1 require formatting, 0 failed
```

Le formatage du même fichier a renvoyé 0 :

```console
$ vix fmt main.cpp
1 formatted, 0 unchanged, 0 require formatting, 0 failed
```

**main.cpp : sortie exacte du moteur de formatage**

```cpp
#include <vix/Print.hpp>
int main()
{
  vix::print("Hello");
  return 0;
}
```

Il s'agit de la sortie réelle du moteur. Dans cet appel, son indentation par défaut est de deux espaces. La commande n'insère pas de ligne vide après l'inclusion. C'est un formateur, pas un outil de validation de la convention éditoriale de quatre espaces de cette documentation. Un second contrôle a renvoyé 0 :

```console
$ vix fmt main.cpp --check
0 formatted, 1 unchanged, 0 require formatting, 0 failed
```

Dans le test de régression examiné, `--check` préserve les octets et les dates de modification des sources. Une exécution normale du formateur qui ne change rien n'a pas non plus besoin de remplacer le fichier. Le formatage en place modifie les fichiers sélectionnés ; examinez la sélection avant de l'utiliser sur une arborescence inconnue.

## Sélection des entrées

Un argument explicite sélectionne un fichier source ou en-tête C++ existant, ou parcourt récursivement un répertoire. Un seul argument est accepté. Les suffixes reconnus sont `.cpp`, `.cc`, `.cxx`, `.hpp`, `.hh`, `.hxx`, `.h`, `.ipp`, `.inl`, `.ixx` et `.cppm`. Les autres fichiers ne sont pas des entrées de formatage. `-d` ou `--dir` change la base de résolution d'un argument relatif et de découverte du projet.

Sans argument, Vix doit établir quels fichiers appartiennent au projet. Dans un projet natif `vix.toml`, il formate les sources déclarées par les cibles et les en-têtes des chemins d'inclusion locaux déclarés, pas tous les fichiers sources voisins. Pour un projet CMake externe, il utilise les sources du système de fichiers appartenant au projet et les informations disponibles de l'API File de CMake, sans configurer un projet uniquement pour le formatage. Si la propriété des fichiers est ambiguë ou si un manifeste natif est invalide, sélectionnez explicitement un fichier ou un répertoire après avoir résolu le problème. Un projet sans entrée admissible peut réussir avec des compteurs nuls, sans lancer clang-format.

La découverte récursive ignore les sorties de construction, `.vix`, les répertoires de gestion de versions, les répertoires de code généré, de fournisseurs, externes ou de dépendances, ainsi que les autres racines exclues semblables. Elle refuse les liens symboliques dans la sélection et impose des limites au nombre de fichiers, à la profondeur et aux métadonnées. Ces restrictions évitent de suivre un chemin inattendu ou de parcourir une arborescence illimitée ; elles ne constituent pas un bac à sable général pour le système de fichiers.

Dans un projet natif, ce manifeste ne déclarait que `main.cpp` :

```toml
format = 1
[project]
name = "fmt-guide"
[[targets]]
name = "app"
kind = "executable"
sources = ["main.cpp"]
```

`main.cpp` et un `other.cpp` non déclaré contenaient initialement des fonctions non formatées sur une seule ligne. La sélection implicite du projet observée a formaté un fichier et laissé `other.cpp` inchangé. Une sélection explicite du répertoire a ensuite trouvé le second fichier :

```console
$ vix fmt
1 formatted, 0 unchanged, 0 require formatting, 0 failed
$ vix fmt . --check
Requires formatting: "other.cpp"
0 formatted, 1 unchanged, 1 require formatting, 0 failed
```

La seconde commande a renvoyé 1. Cette distinction compte lorsqu'un projet contient des sources temporaires ou non déclarées : la sélection native implicite suit les déclarations du manifeste, tandis qu'un répertoire explicite fait parcourir les fichiers admissibles qu'il contient.

## Règles de formatage et moteur

Si aucun fichier de configuration `.clang-format` ou `_clang-format` n'est trouvé parmi les répertoires parents du fichier, Vix applique une configuration intégrée fondée sur LLVM, avec accolades Allman, indentation de deux espaces et limite de 100 colonnes. Lorsqu'une configuration existe, Vix en hérite puis impose ses propres restrictions, notamment la préservation de l'ordre des inclusions et des déclarations `using`. L'implémentation utilise les remplacements fournis par clang-format, vérifie que l'entrée n'a pas changé pendant le traitement et enregistre un fichier modifié par son chemin de stockage protégé. Une configuration personnalisée reste soumise aux champs imposés par Vix.

`clang-format` doit être accessible comme exécutable et annoncer une version 18.x. Vix ne l'installe pas. L'absence du moteur ou une version différente constituent une erreur d'exploitation si des entrées à formater le nécessitent. Un C++ invalide peut tout de même être modifié par le formateur ; le formatage ne prouve pas que le fichier compile.

## Options publiques

| Option | Effet |
|---|---|
| [`[file|directory]`](#selecting-inputs) | Sélectionner explicitement un chemin. |
| [`-d, --dir <path>`](#project-base) | Résoudre le projet et un argument relatif à cet emplacement. |
| [`--check`](#check-only-mode) | Comparer sans écrire. |
| [`--verbose`](#output-controls) | Afficher la version du moteur et le résultat de chaque fichier. |
| [`-q, --quiet`](#output-controls) | Masquer la progression et les résumés ordinaires. |
| [`-h, --help`](#command-help) | Afficher l'aide. |

### Base du projet

`-d path`, `--dir path` et `--dir=path` exigent un répertoire existant. Répéter l'option ou omettre sa valeur constitue une erreur d'argument. L'option ne change pas le répertoire courant de l'interpréteur de commandes.

### Mode contrôle seul

`--check` signale les fichiers qui nécessitent des changements et renvoie 1 s'il en trouve ; il ne les écrit pas. Une comparaison sans différence renvoie 0. L'échec de l'inspection d'un fichier ou de l'appel du formateur renvoie 2, même si d'autres fichiers ont pu être vérifiés.

### Contrôle de la sortie

`--verbose` affiche la version du moteur et le résultat de chaque fichier. `--quiet` ou `-q` masque la progression et les résumés, mais les échecs restent visibles. Ces options ne peuvent pas être combinées.

## Échecs et codes de sortie

La commande renvoie 0 après un formatage terminé ou un contrôle sans différence, 1 si le mode contrôle trouve des différences et 2 pour des arguments invalides ou un échec opérationnel ou partiel. Un fichier sélectionné absent a produit ce diagnostic capturé avec le code de sortie 2 :

```console
$ vix fmt missing.cpp
error[T0000]: Formatting unavailable
  = note: Select an existing C++ source, header or directory
```

[`error[T0000]`](/docs/diagnostics/T0000/) indique l'échec d'une opération de la chaîne d'outils ; la note précise le problème de sélection. Un fichier en lecture seule ou modifié simultanément peut également empêcher une mise à jour sûre. Des fichiers précédents peuvent avoir été mis à jour avant qu'un autre n'échoue : un appel portant sur plusieurs fichiers n'est pas transactionnel. CMake et Ninja ne sont pas nécessaires pour formater un fichier explicitement sélectionné ; clang-format 18.x est requis lorsqu'il existe des fichiers admissibles.

## Code source

- [FmtCommand.cpp: options publiques, invocation du moteur et rapports](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/FmtCommand.cpp)
- [FormatFiles.cpp: découverte des entrées et règles de style](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/fmt/FormatFiles.cpp)
- [FormatStorage.cpp: instantanés et mises à jour contrôlés des fichiers](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/fmt/FormatStorage.cpp)

## Documentation associée

- [`vix build`](/docs/toolchain/commands/build/)
- [`vix test`](/docs/toolchain/commands/test/)
- [`vix.toml`](/docs/toolchain/manifests/vix-toml/)
- [Diagnostics](/docs/diagnostics/)
