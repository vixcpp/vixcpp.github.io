# Installer Vix

Choisissez la distribution hôte correspondant à votre ordinateur. Vix 3.0.2 fournit des archives complètes pour Linux x86-64 GNU et ARM64 GNU, macOS Intel et Apple Silicon, ainsi que Windows x86-64 MSVC. Chacune contient la CLI et son SDK natif correspondant.

| Hôte | Guide d’installation |
| --- | --- |
| Linux x86-64 GNU ou ARM64 GNU | [Linux](/docs/installation/linux/) |
| macOS Intel ou Apple Silicon | [macOS](/docs/installation/macos/) |
| Windows x86-64 MSVC | [Windows](/docs/installation/windows/) |

Les SDK Android ARM64 API 21, Android x86-64 API 21 et WASI Preview 2 inclus sont des **cibles de compilation croisée**, pas des installations hôtes. Consultez les [plateformes](/docs/platforms/) pour leur périmètre qualifié.

Avant l’extraction, [vérifiez l’archive signée](/docs/installation/verification/). Si vous utilisiez Vix 2, suivez le [guide de migration](/docs/installation/migration/). Gardez la CLI et le SDK dans la même distribution extraite : Vix trouve le SDK par rapport à son exécutable.
