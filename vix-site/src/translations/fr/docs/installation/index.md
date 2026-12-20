# Installation et prérequis

La version stable actuelle, [Vix 3.0.2](/releases/v3.0.2/), est publiée sous forme d’une archive complète pour chaque hôte qualifié : Linux x86-64 GNU, Linux ARM64 GNU, Windows x86-64 MSVC, macOS Intel et macOS Apple Silicon. Choisissez le fichier correspondant dans les [téléchargements](/downloads/). Chaque archive contient l’exécutable `vix`, son SDK natif correspondant et les SDK cibles Android ARM64 API 21, Android x86-64 API 21 et WASI Preview 2. Ces SDK cibles servent à la compilation croisée ; ce ne sont pas des exécutables natifs de l’hôte.

Vous choisissez où extraire l’archive. La programmation ordinaire ne nécessite ni reçu d’installation, ni privilèges administrateur, ni programme d’amorçage, ni activation en ligne, ni téléchargement de composants Vix supplémentaires. Conservez la structure des répertoires : la CLI découvre son SDK correspondant par rapport à l’exécutable. Vous pouvez déplacer la distribution extraite ou garder plusieurs versions dans des répertoires distincts. Si vous ajoutez un répertoire `bin` à `PATH`, vérifiez quel exécutable votre shell sélectionne.

Avant de remplacer une ancienne installation, lisez le [guide de migration](/docs/installation/migration/). La CLI Vix 3.0 ne propose pas `vix uninstall` ; une installation de la génération précédente peut fournir cette commande.

## Vérifier l’archive

Authentifiez le fichier canonique `release-manifest.toml` à l’aide de `release-signature.toml` et d’une clé publique Ed25519 obtenue indépendamment d’une source de confiance. Le manifeste signé identifie chaque archive par son hôte, son URL directe, sa taille exacte et son empreinte SHA-256. Comparez les octets de l’archive à l’entrée signée avant de l’extraire. Le [guide de vérification](/docs/installation/verification/) donne la procédure et explique le rôle de `SHA256SUMS` et de la provenance GitHub. Un fichier d’empreintes téléchargé depuis la même source non fiable ne constitue pas, à lui seul, une signature de l’éditeur.

Sous Linux et macOS, une archive `.tar.gz` vérifiée peut être extraite avec l’outil système `tar` ; sous Windows, une archive `.zip` vérifiée peut être extraite avec les outils d’archivage natifs. Utilisez le nom de fichier exact indiqué dans les téléchargements. Le suffixe `-r2` du fichier Vix 3.0.0 Linux x86-64 appartient à cette publication antérieure, pas à Vix 3.0.2.

Après l’extraction, exécutez le programme **par son chemin** avant de modifier `PATH` :

```console
$ /path/to/extracted/bin/vix --version
$ /path/to/extracted/bin/vix help
```

Sous Windows, utilisez `bin\\vix.exe` dans le répertoire extrait. L’archive Vix 3.0.2 vérifiée affiche `vix 3.0.2` ; une archive plus ancienne affiche sa propre version. Gardez ensemble l’exécutable et le SDK issus de la même archive. Une copie extraite manuellement ne devient pas une installation gérée simplement parce qu’elle figure dans `PATH`.

## Outils de développement externes

L’archive fournit Vix, mais ni compilateur C++ externe ni SDK du système d’exploitation. Les constructions natives C++20 ou C++23 nécessitent un compilateur, un éditeur de liens et un environnement de développement hôte compatibles. La compilation croisée avec un SDK cible Android ou WASI inclus nécessite toujours la chaîne d’outils externe Android NDK ou wasi-sdk correspondante. Sous Linux x86-64, un projet natif ordinaire avec `vix.toml` utilise le moteur Vix sans CMake ni Ninja. Les autres hôtes publiés utilisent actuellement un moteur de compatibilité CMake généré pour les manifestes natifs et nécessitent donc CMake et Ninja. Un projet CMake externe ou un paquet exigeant explicitement CMake-config emprunte aussi la voie de compatibilité.

Les cinq archives hôtes ont passé une qualification indépendante d’extraction et de déplacement sur leurs exécuteurs CI correspondants. La compilation croisée avec les SDK cibles inclus a été exercée depuis l’archive complète Linux x86-64 ; l’exécution équivalente depuis les quatre autres hôtes reste non vérifiée. Consultez les [plateformes prises en charge](/docs/platforms/) et le [domaine](/docs/domains/) pertinent avant de compter sur une capacité propre à une plateforme.

## Essayer un programme

Enregistrez le [premier programme](/learn/first-program/) et lancez-le avec l’exécutable extrait. `vix run main.cpp` le construit et l’exécute, tandis que `vix build main.cpp` produit un exécutable nommé dans le répertoire d’invocation. Une application construite peut encore dépendre de l’environnement d’exécution C++ de son hôte, des bibliothèques partagées Vix et d’autres dépendances liées. Testez-la dans l’environnement où vous prévoyez de l’exécuter.

## Utiliser le Registre officiel

Vix 3.0.2 contient l’ancre de confiance publique de récupération du [Registre officiel](/docs/toolchain/registry/). Sur les hôtes Linux qualifiés, la CLI trouve un ensemble de certificats d’autorité système utilisable lorsqu’aucun chemin de certificat n’est défini. La vérification du certificat HTTPS du Registre et des métadonnées signées des paquets reste obligatoire. Vous n’avez pas besoin de créer `registries.toml` ni de définir `SSL_CERT_FILE` pour le service officiel lorsque le magasin d’autorités système est disponible. Les configurations explicites du certificat et du Registre restent prioritaires.

Depuis un projet natif configuré avec une cible exécutable, vous pouvez ajouter un paquet publié et lancer le projet :

```console
$ vix add gaspardkirira/hello-lib --version exact=1.0.0
$ vix run
```

Le [guide des dépendances](/docs/toolchain/dependencies/) explique comment utiliser une exportation du paquet dans votre cible. Le simple ajout d’un paquet ne lie pas automatiquement ses exportations dans chaque projet.
