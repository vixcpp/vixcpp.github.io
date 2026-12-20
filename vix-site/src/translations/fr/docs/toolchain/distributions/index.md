# Distributions complètes et découverte du SDK

Une archive hôte Vix.cpp 3.0 est une arborescence de répertoires déplaçable, pas un programme d’installation. Elle contient le `bin/vix` de l’hôte, ou `bin/vix.exe`, les en-têtes natifs publics dans `include/`, les bibliothèques natives et exports CMake dans `lib/`, les métadonnées du SDK et la configuration de confiance dans `share/vix/`, les licences et la documentation dans `share/`, ainsi que trois SDK cibles isolés dans `target-sdks/`. La CLI native et le SDK indiquent la même version. Leur provenance est enregistrée dans `share/vix/release-build-info.toml` et `share/vix/distribution/source.toml`.

L’ensemble publié comprend des archives `.tar.gz` Linux x86-64 GNU et ARM64 GNU, une archive `.zip` Windows x86-64 MSVC et des archives `.tar.gz` macOS Intel et Apple Silicon. Le manifeste de version signé donne, pour chacune, le nom de fichier, l’URL, la taille, l’empreinte, l’identité de l’hôte et la séquence faisant autorité. L’archive Linux x86-64 finale de Vix 3.0.0 utilise un nom de fichier externe distinct avec le suffixe `-r2` afin que les anciens et nouveaux octets ne partagent pas une URL de cache indiscernable. Toutes les archives 3.0.0 portent la même version logicielle malgré ce suffixe.

### Bibliothèques d’exécution gérées dans Vix 3.0.1

Une construction Linux utilisant les bibliothèques OpenSSL gérées par le SDK nécessite les bibliothèques d’exécution vérifiées à côté de sa sortie. Vix 3.0.0 pouvait omettre l’ensemble `.vix-runtime` lorsque les noms de fichiers du SDK et les noms d’exécution ELF différaient. Vix 3.0.1 associe les octets vérifiés du SDK à leurs identités d’exécution et les publie pour les projets natifs et les fichiers sources autonomes. Par exemple, distribuez un exécutable Linux avec son répertoire `.vix-runtime` généré, puis vérifiez les bibliothèques qu’il charge après déplacement. Une installation système d’OpenSSL ne prouve pas que l’ensemble géré par le SDK a été publié. Consultez [la construction d’un projet](/docs/toolchain/commands/build/) et la [vérification des versions](/docs/installation/verification/).

<!-- version-history:managed-runtime:start -->
## Historique des versions

<p class="technical-scroll-hint">Faites défiler horizontalement pour voir toutes les colonnes.</p>
<div class="technical-table-scroll" role="region" aria-label="historique des versions des bibliothèques d’exécution gérées" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">Concerne</th><th scope="col"><a href="/docs/statuses/#behavior-status">Statut</a></th><th scope="col">Comportement observable</th><th scope="col">Limites restantes</th></tr></thead><tbody><tr><td>3.0.0</td><td>Projets natifs et constructions de sources C++ autonomes sous Linux utilisant OpenSSL géré par le SDK</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Problème connu</span></td><td>Une construction pouvait omettre .vix-runtime lorsque les noms des fichiers du SDK différaient des SONAME ELF. L’exécutable pouvait ne pas se charger ou utiliser à la place une bibliothèque système disponible.</td><td>Le problème nécessitait une dépendance dynamique gérée ; il ne concernait pas toutes les constructions ni les bibliothèques statiques.</td></tr><tr><td>3.0.1</td><td>Publication des bibliothèques d’exécution ELF sous Linux pour les projets natifs et sources autonomes</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Corrigé</span></td><td>La chaîne d’outils lit le SONAME vérifié d’une bibliothèque du SDK, publie les octets correspondants sous ce nom d’exécution et vérifie les identités SHA-256 ainsi que les reçus d’exécution, y compris pour les constructions en cache.</td><td>L’ensemble doit accompagner l’exécutable après déplacement. La correction ne qualifie pas les bibliothèques système arbitraires et ne change pas les règles d’exécution hors Linux.</td></tr></tbody></table></div>

Source du comportement décrit ci-dessus : [Vix 3.0.0](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/SdkUsage.cpp) · [Vix 3.0.1](https://github.com/vixcpp/cli/blob/484e4c92819ad6144dfcc9de8dbafb5b0845359a/src/project/native/SdkUsage.cpp). Les exemples d’exécution ailleurs sur cette page conservent les versions indiquées.
<!-- version-history:managed-runtime:end -->

## SDK natif

La CLI trouve le SDK à côté de son propre exécutable. `share/vix/native-sdk-usage.json` enregistre l’architecture hôte du SDK installé, les informations sur le compilateur et l’ABI, les chemins d’inclusion des composants, les définitions de compilation, les chemins des bibliothèques, les exigences d’édition de liens et la maturité des composants. Le planificateur natif utilise ces chemins au lieu de deviner quelles bibliothèques sont présentes. Cela empêche aussi une CLI extraite d’une archive d’utiliser silencieusement un ancien SDK sans rapport simplement parce qu’il se trouve dans `PATH`.

Une application construite avec une bibliothèque partagée nécessite encore cette bibliothèque et son propre environnement d’exécution système lorsqu’elle est exécutée hors de l’environnement de construction. L’archive contient les dépendances d’exécution prévues par le contrat d’empaquetage de sa plateforme ; elle ne comprend pas de compilateur généraliste, de SDK système, d’Android NDK, de wasi-sdk ou toutes les dépendances possibles d’une application. La page [Installation](/docs/installation/) explique l’exécution directe, et la [vérification](/docs/installation/verification/) explique comment authentifier l’archive avant utilisation.

## SDK cibles inclus

Les répertoires distincts `target-sdks/android-arm64-v8a-api21/`, `target-sdks/android-x86_64-api21/` et `target-sdks/wasm32-wasip2/` contiennent chacun des en-têtes, bibliothèques, exports et un `share/vix/target-sdk.toml` propres à la cible. Ils sont construits et qualifiés indépendamment avant leur inclusion dans l’archive hôte complète. Leurs bibliothèques ne doivent pas être liées aux cibles natives de l’hôte. Déplacer la distribution externe conserve ces répertoires à côté de la CLI ; aucun téléchargement ultérieur de composant Vix n’est nécessaire pour les découvrir.

Un SDK cible fournit les bibliothèques Vix pour l’ABI indiquée. Il ne fournit **pas** le compilateur cible externe, l’éditeur de liens, le sysroot de la plateforme ou l’environnement d’exécution. La version a exercé la compilation croisée avec ces SDK inclus à partir de l’archive hôte Linux x86-64. Une compilation croisée équivalente depuis les quatre autres archives hôtes, ainsi que l’exécution Android sur des appareils physiques, restent non vérifiées. Ne sélectionnez une cible prise en charge que lorsque la chaîne d’outils externe correspondante est installée.

## Utilisateurs externes de CMake

La distribution comprend des exports `lib/cmake/Vix/` pour les projets CMake externes. C’est une voie d’intégration pour les projets qui utilisent déjà CMake. Un projet natif `vix.toml` utilise le moteur Vix sans CMake sur le chemin par défaut qualifié sous Linux x86-64. Sur les autres hôtes publiés, les manifestes natifs utilisent actuellement un moteur de compatibilité CMake généré et nécessitent CMake et Ninja. Les projets CMake externes et les graphes exigeant un export CMake-config empruntent également une voie de compatibilité. Distinguez ces deux flux lorsque vous décrivez les prérequis de construction.

## Propriété de l’installation et mise à niveau

Une arborescence extraite manuellement appartient au développeur ou au gestionnaire de paquets externe qui l’y a placée. Elle ne nécessite aucun reçu Vix et peut coexister avec une autre version dans un autre répertoire. `vix upgrade` est une fonctionnalité expérimentale de gestion des installations, pas le mécanisme de mise à jour de toutes les archives. Elle rejette une arborescence non gérée et les chemins gérés non pris en charge avant activation. Pour mettre à jour une installation manuelle, vérifiez une archive complète plus récente, extrayez-la séparément, testez ensemble la CLI et le SDK, puis modifiez votre propre sélection dans le shell ou le gestionnaire de paquets.

## Code source

Les liens ci-dessous documentent les sources antérieures relatives aux distributions et à la découverte du SDK. L’historique des versions ci-dessus renvoie à l’implémentation publiée du moteur d’exécution géré de Vix 3.0.1.

- [NativeDevelopmentRuntime.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeDevelopmentRuntime.cpp) sélectionne le SDK installé et le moteur de construction.
- [VixCanonicalConfig.cmake.in](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/cmake/VixCanonicalConfig.cmake.in) déclare la découverte des composants du SDK pour les utilisateurs de CMake.

## Documentation associée

- [Téléchargements](/downloads/)
- [Installation](/docs/installation/)
- [Plateformes prises en charge](/docs/platforms/)
- [Système de construction natif](/docs/toolchain/build-system/)
