# Installer Vix sous Windows

Utilisez l’archive hôte publiée de Vix 3.0.2 pour Windows x86-64 MSVC.

## Prérequis

Installez Visual Studio 2022 Build Tools avec la charge de travail Développement Desktop en C++ et un SDK Windows. Ouvrez un Developer PowerShell où `cl.exe` est disponible. Les projets natifs [`vix.toml`](/docs/toolchain/manifests/vix-toml/) utilisent actuellement le moteur de compatibilité CMake généré : installez CMake et Ninja et rendez-les accessibles dans ce terminal.

## Choisir et télécharger

Choisissez l’archive hôte exacte dans les [téléchargements](/downloads/). Les SDK Android et WASI inclus sont des entrées pour des cibles, pas des exécutables hôtes.

## Vérifier et extraire

Vérifiez le manifeste signé et l’archive avec la [procédure de vérification](/docs/installation/verification/) avant extraction. Extrayez dans un répertoire que vous contrôlez et gardez `bin` avec le SDK.

```powershell
Expand-Archive -LiteralPath .\vix-x86_64-windows-msvc-3.0.2.zip -DestinationPath $HOME\vix-3.0.2
```

## Configurer PATH

Lancez d’abord l’exécutable par son chemin complet. Pour le sélectionner dans le terminal courant, ajoutez son répertoire `bin` à `PATH` :

```powershell
$env:PATH = "C:\path\to\extracted\bin;$env:PATH"
```

## Vérifier l’installation

Contrôlez l’exécutable sélectionné et sa version. Gardez son SDK correspondant à proximité.

```powershell
& "C:\path\to\extracted\bin\vix.exe" --version
```

## Exécuter un premier programme

Enregistrez l’exemple complet de [Premier programme](/learn/first-program/) dans `main.cpp`, puis lancez `vix main.cpp` depuis ce répertoire. Le compilateur et le SDK doivent être disponibles. La [commande run](/docs/toolchain/commands/run/) décrit cette forme à fichier unique.

```powershell
vix main.cpp
```

## Poursuivre

Créez un [projet natif](/learn/first-project/) ou consultez le [système de construction](/docs/toolchain/build-system/) pour les détails du moteur.
