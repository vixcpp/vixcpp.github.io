# Plateformes prises en charge

Vix est une plateforme de programmation C++ pour le développement de logiciels natifs. Vix 3.0.2 propose des distributions complètes pour cinq **hôtes** Linux, Windows et macOS, ainsi que des SDK pour certaines **cibles** Android et WASI. L’hôte exécute la CLI Vix et le SDK natif. La cible est l’environnement dans lequel l’application compilée s’exécutera. La **prise en charge à l’exécution** décrit ce que cette application peut réellement faire. La présence d’un SDK cible ne suffit pas à établir cette prise en charge.

- [Hôtes natifs](#can-i-use-vix-on-my-operating-system) et [versions de système d’exploitation qualifiées](#which-operating-system-versions-are-supported)
- [Outils à installer](#what-do-i-need-to-install) et [moteurs de construction](#does-vix-require-cmake-or-ninja)
- [Cibles Android et WebAssembly](#can-i-develop-for-android-or-webassembly)
- [Disponibilité des composants](#which-vix-components-are-available-on-my-platform)
- [Utilisation en production](#can-i-use-vix-in-production), [limites](#what-are-the-current-limitations) et [points de départ](#where-do-i-start)

## Puis-je utiliser Vix sur mon système d’exploitation ?

Vix 3.0.2 publie une CLI complète et le SDK natif correspondant pour chacun des hôtes ci-dessous. La [page de téléchargement](/downloads/) indique les noms des archives actuelles et les informations de vérification signées.

<p class="technical-scroll-hint">Faites défiler le tableau horizontalement pour voir toutes les colonnes.</p>

| Système d’exploitation | Architecture | Distribution | Moteur par défaut des projets natifs | Environnement qualifié |
| --- | --- | --- | --- | --- |
| Linux | x86-64 GNU | Disponible | Moteur Vix | Ubuntu 24.04 |
| Linux | ARM64 GNU | Disponible | Compatibilité CMake | Ubuntu 24.04 ARM |
| Windows | x86-64 MSVC | Disponible | Compatibilité CMake | Windows Server 2022 |
| macOS | x86-64 Intel | Disponible | Compatibilité CMake | macOS 15 Intel |
| macOS | ARM64 Apple Silicon | Disponible | Compatibilité CMake | macOS 15 |

Chaque archive a passé la [qualification de l’hôte pour Vix 3.0.2](/releases/v3.0.2/) sur son exécuteur désigné. Elle contient la CLI et le SDK Vix, mais ne remplace ni le compilateur C++ de l’hôte ni toutes les dépendances système. Sous Linux x86-64, les projets natifs ordinaires utilisent le moteur Vix par défaut ; les autres hôtes utilisent un projet CMake généré. Le [système de construction natif](/docs/toolchain/build-system/) explique quand ce choix change.

## Quelles versions des systèmes d’exploitation sont prises en charge ?

Le tableau ci-dessus nomme les **environnements testés**, pas les versions minimales prises en charge. Une distribution existe pour chaque système et architecture répertoriés. Les tests de version établissent son comportement sur l’exécuteur indiqué. D’autres versions peuvent fonctionner, mais le relevé de version ne les vérifie pas indépendamment.

La compatibilité Linux dépend aussi de l’architecture, du compilateur, des bibliothèques d’exécution et de l’environnement système. La qualification Windows a utilisé Windows Server 2022. La qualification macOS a utilisé des exécuteurs macOS 15 ; la signature Apple Developer ID, la notarisation et le comportement de Gatekeeper lors des téléchargements par navigateur n’en faisaient pas partie. Consultez le [relevé de qualification de la version](/releases/v3.0.2/) et testez l’environnement dans lequel vous prévoyez de déployer.

## Que dois-je installer ?

Utilisez une chaîne d’outils compatible avec C++20 et avec le SDK de l’hôte choisi. L’archive fournit les bibliothèques et outils Vix, pas un compilateur C++ généraliste.

| Hôte | Compilateur ou chaîne d’outils de la plateforme | Outils supplémentaires pour le moteur par défaut des projets natifs |
| --- | --- | --- |
| Linux x86-64 GNU | GCC ou Clang compatible | CMake et Ninja ne sont pas nécessaires sur le chemin qualifié du moteur Vix. |
| Linux ARM64 GNU | GCC ou Clang compatible | CMake et Ninja. |
| Windows x86-64 MSVC | Outils MSVC compatibles | CMake et Ninja. |
| macOS Intel | Chaîne d’outils de développement Apple compatible | CMake et Ninja. |
| macOS Apple Silicon | Chaîne d’outils de développement Apple compatible | CMake et Ninja. |

Un projet CMake externe ou une dépendance exigeant une exportation CMake-config peut aussi nécessiter CMake et Ninja sous Linux x86-64. Les constructions pour une cible nécessitent le compilateur externe et le SDK de plateforme correspondants. Ce tableau ne fixe pas de versions minimales universelles pour les compilateurs ou les systèmes. Commencez par l’[installation](/docs/installation/), les [distributions complètes](/docs/toolchain/distributions/) et le [guide du système de construction](/docs/toolchain/build-system/).

## Puis-je développer pour Android ou WebAssembly ?

Oui, pour les cibles documentées. Chaque archive complète pour hôte contient les trois SDK cibles suivants. La version a exercé la compilation croisée **depuis la distribution hôte Linux x86-64** ; les constructions équivalentes depuis les quatre autres hôtes n’ont pas été établies.

<p class="technical-scroll-hint">Faites défiler le tableau horizontalement pour voir toutes les colonnes.</p>

| Cible | Architecture | SDK cible inclus | Chaîne d’outils externe | Qualification de la version |
| --- | --- | --- | --- | --- |
| Android | ARM64-v8a | Android API 21 | Android NDK compatible | Compilation croisée testée depuis Linux x86-64 ; exécution sur appareil physique non vérifiée. |
| Android | x86-64 | Android API 21 | Android NDK compatible | Compilation croisée testée depuis Linux x86-64 ; exécution sur appareil physique non vérifiée. |
| WebAssembly / WASI | `wasm32-wasip2` | WASI Preview 2 | wasi-sdk compatible ; environnement d’exécution adapté pour lancer le programme | Compilation croisée et vérifications limitées à l’exécution ; partiellement testé. |

Aucune archive de **CLI hôte** Android ou WASI n’est publiée. La compilation pour Android n’établit ni les autorisations de l’application ni son comportement sur un appareil physique. WASI Preview 2 n’est pas le WebAssembly du navigateur, et les capacités accordées par son hôte diffèrent des fonctions d’un système d’exploitation natif. Le [guide des distributions](/docs/toolchain/distributions/) explique la structure du SDK. Consultez la matrice des composants avant de choisir une cible.

## Quels composants Vix sont disponibles sur ma plateforme ?

Cette matrice résume la disponibilité des composants de Vix 3.0.2. **Pris en charge** désigne le périmètre documenté d’une capacité, pas un test exhaustif à l’exécution. **Non vérifié** indique l’absence d’éléments sur l’exécution, pas une exclusion explicite. Consultez le contrat du domaine concerné pour les opérations particulières et les [définitions des états](/docs/statuses/#qualification-status) pour ces termes.

<p class="technical-scroll-hint">Faites défiler la matrice horizontalement pour voir toutes les plateformes.</p>

| Composant | Linux | Windows | macOS | Android | WASI Preview 2 |
| --- | --- | --- | --- | --- | --- |
| [Vix Standard](/docs/standard/) | Pris en charge | Pris en charge | Pris en charge | Interfaces fondamentales disponibles ; `input` et `print` non pris en charge | Interfaces fondamentales disponibles ; `input` et `print` non pris en charge |
| [Files](/docs/domains/files/) | Pris en charge | Pris en charge | Pris en charge | Fournisseur disponible ; exécution sur appareil non vérifiée | Fournisseur disponible ; chemins accordés par l’hôte ; périmètre d’exécution limité |
| [Process](/docs/domains/process/) | Pris en charge | Pris en charge | Pris en charge | Fournisseur disponible ; exécution sur appareil non vérifiée | Création de processus non prise en charge |
| [Network](/docs/domains/network/) | Pris en charge | Pris en charge ; périmètre d’exécution limité | Pris en charge ; périmètre d’exécution limité | Moteur disponible ; exécution sur appareil non vérifiée | Fournisseur coopératif ; modes en arrière-plan et bloquant non pris en charge |
| [Concurrency](/docs/domains/concurrency/) | Pris en charge | Pris en charge ; périmètre d’exécution limité | Pris en charge ; périmètre d’exécution limité | Fournisseur de travailleurs disponible ; exécution sur appareil non vérifiée | Création de travailleurs non prise en charge |
| [TLS](/docs/domains/tls/) | Pris en charge avec la version correspondante d’OpenSSL | Construction disponible avec la version correspondante d’OpenSSL ; qualification de sécurité à l’exécution limitée | Construction disponible avec la version correspondante d’OpenSSL ; qualification de sécurité à l’exécution limitée | Non pris en charge par le contrôle actuel de construction | Non pris en charge par le contrôle actuel de construction |
| [HTTP](/docs/domains/http/) | HTTP/1.1 pris en charge ; HTTPS nécessite TLS | Construction disponible ; périmètre d’exécution limité | Construction disponible ; périmètre d’exécution limité | Non pris en charge par le contrôle actuel de construction | Non pris en charge par le contrôle actuel de construction |

**Disponibilité ne signifie pas qualification.** La version a qualifié les archives hôtes complètes et certains consommateurs des SDK cibles, mais n’a pas exercé chaque opération de chaque domaine sur chaque hôte. La documentation des domaines apporte des éléments plus précis : [plateformes Files](/docs/domains/files/platform-support/), [plateformes Process](/docs/domains/process/platform-security/), [plateformes Network](/docs/domains/network/platform-support/), [plateformes Concurrency](/docs/domains/concurrency/platform-support/), [fournisseur TLS](/docs/domains/tls/provider-and-platform/) et [interopérabilité HTTP](/docs/domains/http/interoperability-and-platform/). Le [contrat d’entrée et de sortie](/docs/standard/input-output/) de Standard précise les restrictions d’Android et de WASI. Le [registre de l’état technique](/docs/statuses/) consigne les problèmes publiés par version.

## Vix exige-t-il CMake ou Ninja ?

**Pas toujours.** Sous Linux x86-64, les projets natifs ordinaires avec `vix.toml` utilisent normalement le moteur Vix, qui planifie le travail du compilateur et de l’éditeur de liens sans générer de projet CMake. Les quatre autres hôtes publiés utilisent un moteur de compatibilité CMake généré pour les manifestes natifs et nécessitent CMake et Ninja pour ce flux de travail.

Un projet natif dont le graphe de dépendances exige explicitement une exportation CMake-config peut emprunter la voie de compatibilité, même sous Linux x86-64. Un projet CMake externe existant continue d’utiliser CMake. Le SDK fournit aussi des exportations CMake aux projets qui utilisent Vix sans manifeste natif Vix. Consultez le [système de construction natif](/docs/toolchain/build-system/) pour le choix du moteur et les outils nécessaires.

## Puis-je utiliser Vix en production ?

Vix 3.0.2 est une version stable publiée avec des distributions hôtes qualifiées. Son adéquation à la production dépend des composants et des opérations utilisés par votre application, de son environnement de déploiement, de la gestion des échecs et des exigences de sécurité. La qualification de l’hôte ne certifie ni chaque API ni chaque configuration d’exécution. Consultez les [contrats des domaines](/docs/domains/) et les [problèmes techniques](/docs/statuses/), puis testez votre application dans l’environnement prévu. Aucune certification pour les systèmes critiques pour la sécurité n’est revendiquée ici.

## Quelles sont les limites actuelles ?

- Les cinq archives hôtes ne qualifient pas chaque version de système, architecture, compilateur ou configuration d’exécution.
- Les SDK Android et WASI sont des cibles de compilation croisée, pas des hôtes CLI Vix natifs. L’exécution sur appareil Android physique et la compilation croisée depuis les quatre autres archives hôtes restent non vérifiées dans le relevé de version.
- WASI possède des capacités d’exécution différentes : la création de processus et de travailleurs Concurrency n’est pas disponible ; Network utilise un fournisseur coopératif avec des modes d’exécution restreints.
- Les manifestes natifs sous Linux ARM64, Windows et macOS utilisent le moteur de compatibilité CMake. Des compilateurs, SDK de plateforme et environnements d’exécution externes peuvent rester nécessaires.
- La signature Apple Developer ID et la notarisation macOS ne faisaient pas partie de la qualification de la version.
- La mise à niveau gérée automatiquement par [`vix upgrade`](/docs/toolchain/commands/upgrade/) est expérimentale. L’installation à partir d’une archive suit les [instructions de remplacement manuel](/docs/toolchain/distributions/).
- Certaines opérations des domaines ont d’autres limites de plateforme et d’autorisation. Consultez leurs pages avant de vous appuyer sur une opération précise.

## Quelle plateforme choisir ?

| Je veux… | Point de départ |
| --- | --- |
| Construire une application native Linux x86-64 | Distribution complète Linux x86-64. |
| Développer sous Linux ARM64 | Distribution complète Linux ARM64 et compilateur compatible. |
| Développer sous Windows | Distribution Windows x86-64 et outils MSVC. |
| Développer sous macOS Intel ou Apple Silicon | Distribution macOS correspondante et outils de développement Apple. |
| Compiler pour Android | Hôte qualifié Linux x86-64, SDK cible Android correspondant et Android NDK. |
| Construire une application WASI | Hôte qualifié Linux x86-64, SDK cible WASI Preview 2 et wasi-sdk compatible. |
| Utiliser Vix dans un projet CMake externe | SDK Vix natif correspondant et ses exportations CMake. |

Ces points de départ ne garantissent pas que chaque fonction de la cible soit disponible ou qualifiée.

## Par où commencer ?

Téléchargez l’archive signée depuis les [téléchargements](/downloads/), puis suivez l’[installation](/docs/installation/) et les [premiers pas](/learn/). Utilisez le [guide du système de construction](/docs/toolchain/build-system/) pour choisir un flux de travail, les [domaines](/docs/domains/) pour connaître les limites des capacités et la [référence API](/docs/reference/) pour les contrats publics précis.
