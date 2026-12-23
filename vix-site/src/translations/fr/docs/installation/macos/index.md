# Installer Vix sous macOS

Utilisez l’archive hôte publiée de Vix 3.0.2 pour macOS Intel ou Apple Silicon.

## Prérequis

Installez les outils de ligne de commande Apple avec `xcode-select --install` et vérifiez que `clang++` compile en C++20. Les projets natifs [`vix.toml`](/docs/toolchain/manifests/vix-toml/) sur ces hôtes publiés utilisent actuellement le moteur de compatibilité CMake généré : installez également CMake et Ninja.

## Choisir et télécharger

Choisissez l’archive hôte exacte dans les [téléchargements](/downloads/). Les SDK Android et WASI inclus sont des entrées pour des cibles, pas des exécutables hôtes.

## Vérifier et extraire

Remplacez `<host>` dans la commande ci-dessous par `x86_64-macos` or `aarch64-macos`, selon l’archive téléchargée. Vérifiez le manifeste signé et l’archive avec la [procédure de vérification](/docs/installation/verification/) avant extraction. Extrayez dans un répertoire que vous contrôlez et gardez `bin` avec le SDK.

```console
$ mkdir -p "$HOME/Applications"
$ tar -xzf vix-<host>-3.0.2.tar.gz -C "$HOME/Applications"
```

## Configurer PATH

Lancez d’abord l’exécutable par son chemin complet. Pour le sélectionner dans le terminal courant, ajoutez son répertoire `bin` à `PATH` :

```console
$ export PATH="/path/to/extracted/bin:$PATH"
```

## Vérifier l’installation

Contrôlez l’exécutable sélectionné et sa version. Gardez son SDK correspondant à proximité.

```console
$ /path/to/extracted/bin/vix --version
```

## Exécuter un premier programme

Enregistrez l’exemple complet de [Premier programme](/learn/first-program/) dans `main.cpp`, puis lancez `vix main.cpp` depuis ce répertoire. Le compilateur et le SDK doivent être disponibles. La [commande run](/docs/toolchain/commands/run/) décrit cette forme à fichier unique.

```console
$ vix main.cpp
```

## Poursuivre

Créez un [projet natif](/learn/first-project/) ou consultez le [système de construction](/docs/toolchain/build-system/) pour les détails du moteur.
