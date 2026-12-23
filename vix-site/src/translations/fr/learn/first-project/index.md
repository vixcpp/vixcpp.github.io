# Premier projet

Avec [Vix 3.0.2 installé](/docs/installation/) et un compilateur C++ disponible, créez un projet natif produisant un exécutable. Les guides d’installation couvrent [Linux](/docs/installation/linux/), [macOS](/docs/installation/macos/) et [Windows](/docs/installation/windows/).

## Créer le projet

[`vix new`](/docs/toolchain/commands/new/) crée le répertoire `hello`. Entrez dans ce répertoire avant les commandes du projet :

```console
$ vix new hello
$ cd hello
```

## Examiner les fichiers

Vix 3.0.2 crée les fichiers initiaux suivants :

```text
hello/
├── vix.toml
└── src/
    └── main.cpp
```

[`vix.toml`](/docs/toolchain/manifests/vix-toml/) décrit la construction. `src/main.cpp` contient le programme. L’état de construction n’apparaît qu’après une compilation ; il ne fait pas partie de cette arborescence initiale.

## Lire le manifeste

Le fichier `vix.toml` généré contient :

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

Le projet s’appelle `hello`, utilise C++20 et possède une cible exécutable construite depuis `src/main.cpp`. La [référence du manifeste](/docs/toolchain/manifests/vix-toml/) décrit les champs et cibles supplémentaires.

## Lire le programme

Le fichier `src/main.cpp` généré contient :

```cpp
#include <vix/Print.hpp>

int main()
{
  vix::print("Hello, world!");
  return 0;
}
```

Modifiez ce fichier pour changer le programme. [`vix::print`](/docs/reference/standard/functions/print/) écrit son message sur la sortie standard.

## Exécuter le projet

[`vix run`](/docs/toolchain/commands/run/) construit l’exécutable si nécessaire, puis le lance :

```console
$ vix run
```

Le programme affiche `Hello, world!`. Vix peut également afficher la progression de la compilation et de l’édition des liens.

## Construire le projet

[`vix build`](/docs/toolchain/commands/build/) compile sans démarrer le programme :

```console
$ vix build
```

Pour une construction native sous Linux avec Vix 3.0.2, l’exécutable se trouve sous `.vix/build/<context>/backend/hello`. Le répertoire de contexte dépend de la configuration de construction ; son chemin ne doit pas être fixé dans un script. La [commande build](/docs/toolchain/commands/build/) explique les emplacements pour les autres moteurs. `vix run` sélectionne la cible du projet sans demander ce chemin.

## Modifier et relancer

Dans `src/main.cpp`, remplacez `"Hello, world!"` par `"Hello, Vix!"`. Relancez `vix run` ; le programme affiche `Hello, Vix!`.

## Continuer

Explorez le [Toolchain](/docs/toolchain/), le [Standard](/docs/standard/) et les [Domaines](/docs/domains/). Lorsque le projet a besoin de paquets, consultez la [gestion des dépendances](/docs/toolchain/dependencies/) et le [Registry](/docs/toolchain/registry/).
