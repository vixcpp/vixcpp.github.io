# `vix publish`

`vix publish` prépare le paquet du répertoire courant et soumet une version immuable à son Registre configuré. La commande lit `vix.package.toml` pour l'identité du Registre, la version, l'intégration, les exportations et les dépendances du paquet. Elle encode l'arborescence du paquet comme objet de contenu canonique, calcule son identifiant SHA-256 et soumet l'objet et le contrat au Registre. Publier diffère de pousser un dépôt Git : les utilisateurs acquièrent l'objet de contenu sélectionné par le Registre et vérifient ses métadonnées signées.

Le [Registre officiel Vix](https://registry.vixcpp.com/) est le service de publication et de découverte des paquets. La [page d'autorisation](https://registry.vixcpp.com/authorize) traite l'approbation interactive. Une interface accessible ne prouve pas qu'une publication donnée a réussi ; le CLI et le Registre doivent confirmer la nouvelle version.

Le dépôt Vix examiné correspond à `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6` et la source du CLI à `076a8be52e91219d7ed5425770acf73f28750440`. L'exécutable utilisé pour la validation locale était `vix 3.0.0-dev.127227c`, une autre révision de développement.

## Aide de la commande

L'exécutable installé a renvoyé :

```console
$ vix publish --help
Usage:
  vix publish

Publish the current Registry package described by vix.package.toml.
The official Registry uses browser authorization. Set VIX_REGISTRY_TOKEN for CI.
Private Registries may use publishing.toml and a configured token environment variable.
```

`vix publish` n'accepte ni nom de paquet ni version comme argument positionnel. La version est déclarée dans `vix.package.toml`. La commande n'a aucune option publique `--dry-run`, `--registry`, `--force` ou `--token`. Le CLI normalise les options globales `--verbose` et `--quiet` avant de répartir la commande ; les [options globales](/docs/toolchain/commands/global/) en décrivent le traitement. `vix publish` ne construit ni ne teste le paquet au préalable ; faites-le explicitement avant la publication.

## Préparer un paquet natif

Une petite bibliothèque native publiable peut avoir cette structure :

```text
sample/
├── include/
│   └── sample.hpp
├── src/
│   └── sample.cpp
├── vix.toml
└── vix.package.toml
```

**include/sample.hpp**

```cpp
#pragma once

int sample();
```

**src/sample.cpp**

```cpp
#include <sample.hpp>

int sample()
{
    return 1;
}
```

**vix.toml**

```toml
format = 1

[project]
name = "sample"

[[targets]]
name = "sample_core"
kind = "static"
sources = ["src/sample.cpp"]

[targets.includes]
public = ["include"]
```

**vix.package.toml**

```toml
format = 1

[package]
source = "registry"
registry = "vix"
publisher = "example"
name = "sample"
version = "1.0.0"

[integration]
type = "native-vix"
include-roots = ["include"]

[[exports]]
name = "core"
project-target = "sample_core"
```

L'identité du paquet associe le Registre logique `vix` à `example/sample` ; `1.0.0` désigne la publication. Le nom d'exportation `core` est celui qu'un utilisateur associe à sa cible. `project-target` désigne `sample_core` dans `vix.toml`. `include-roots` désigne le répertoire des en-têtes publics. L'éditeur doit contrôler l'espace de noms et être autorisé par le Registre ; écrire `publisher = "example"` ne donne pas cette permission.

La vérification préalable à la publication par le CLI valide le contrat du paquet et les racines d'inclusion. La construction native vérifie que la cible C++ compile réellement. Cette vérification préalable ne démontre pas à elle seule que chaque exportation désigne une cible constructible dans le projet. Le paquet peut être construit localement avant publication :

```console
$ vix build --quiet
```

La vérification préalable ne démontre pas que les cibles exportées se construisent sur d'autres plateformes. Examinez l'arborescence du paquet et effectuez les constructions et tests applicables avant l'envoi.

## Contrat du paquet

[`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/) est le contrat de distribution ; [`vix.toml`](/docs/toolchain/manifests/vix-toml/) décrit les cibles natives de construction du paquet. L'analyseur refuse les champs inconnus et ceux utilisés avec un mauvais type de source ou d'intégration.

| Champ | Exigence et effet |
|---|---|
| [`format`](/docs/toolchain/manifests/vix-package-toml/#field-format) | Entier `1` obligatoire. |
| [`package.source`](/docs/toolchain/manifests/vix-package-toml/#field-package-source) | Doit valoir `registry` pour la publication. Un contrat de source Git n'a pas d'identité de publication dans le Registre et est refusé par publish. |
| [`package.registry`](/docs/toolchain/manifests/vix-package-toml/#field-package-registry), [`publisher`](/docs/toolchain/manifests/vix-package-toml/#field-package-publisher), [`name`](/docs/toolchain/manifests/vix-package-toml/#field-package-name), [`version`](/docs/toolchain/manifests/vix-package-toml/#field-package-version) | Identifiants obligatoires du Registre et de la publication. |
| [`package.description`](/docs/toolchain/manifests/vix-package-toml/#field-package-description) | Texte facultatif d'une ligne, 240 octets au maximum. |
| [`package.license`](/docs/toolchain/manifests/vix-package-toml/#field-package-license) | Expression SPDX facultative, 256 octets au maximum. C'est une déclaration de l'éditeur, pas un audit de licence. |
| [`package.repository`](/docs/toolchain/manifests/vix-package-toml/#field-package-repository), [`homepage`](/docs/toolchain/manifests/vix-package-toml/#field-package-homepage) | URL HTTP(S) facultatives sans identifiants intégrés, chacune de 2 048 octets au maximum. |
| [`package.keywords`](/docs/toolchain/manifests/vix-package-toml/#field-package-keywords) | Tableau facultatif d'au plus 12 identifiants minuscules distincts, chacun de 32 octets au maximum. |
| [`integration.type`](/docs/toolchain/manifests/vix-package-toml/#field-integration-type) | `native-vix` ou intégration CMake externe `cmake-config`. |
| [`integration.include-roots`](/docs/toolchain/manifests/vix-package-toml/#field-integration-include-roots) | Tableau obligatoire de répertoires normalisés relatifs au paquet pour `native-vix`. Les racines doivent exister, sans se chevaucher ni traverser de lien symbolique. |
| [`exports.name`](/docs/toolchain/manifests/vix-package-toml/#field-exports-name) | Au moins une exportation unique en minuscules destinée aux utilisateurs du paquet. |
| [`exports.project-target`](/docs/toolchain/manifests/vix-package-toml/#field-exports-project-target) | Cible native du projet nommée par une exportation `native-vix`. |
| [`packages`](/docs/toolchain/manifests/vix-package-toml/#field-packages) | Dépendances transitives facultatives. |

Par exemple, une publication ultérieure peut ajouter des métadonnées descriptives facultatives. Ce contrat complet est valide pour la même organisation native après avoir changé la version en `1.0.1` :

```toml
format = 1

[package]
source = "registry"
registry = "vix"
publisher = "example"
name = "sample"
version = "1.0.1"
description = "Small integer value library"
license = "MIT"
keywords = ["sample"]

[integration]
type = "native-vix"
include-roots = ["include"]

[[exports]]
name = "core"
project-target = "sample_core"
```

L'analyseur accepte une description, une syntaxe de licence SPDX, des URL de dépôt et de page d'accueil ainsi que des mots-clés. Les métadonnées sont liées à une publication. Le catalogue du Registre expose les métadonnées déclarées si son serveur est disponible ; il n'invente ni descriptions ni licences manquantes.

### Formes d'intégration prises en charge

Une exportation `native-vix` peut désigner une cible native d'interface, statique ou partagée. La validation des paquets natifs vérifie que la cible existe et appartient à l'une de ces catégories de bibliothèque. L'exemple précédent utilise une cible statique. Un projet ne contenant qu'une interface peut réussir la vérification préalable à la publication alors que `vix build` produit [`error[B0000]`](/docs/diagnostics/B0000/) faute de cible constructible. Testez l'interface par l'intermédiaire d'un utilisateur du paquet lors de sa validation. L'analyseur accepte également un contrat `cmake-config` avec des exportations `config-name` et `cmake-target`, mais c'est une voie d'intégration CMake externe ; elle exige une configuration de paquet CMake utilisable par les utilisateurs. Aucun des deux types d'intégration n'implique que la vérification préalable du CLI compile toutes les cibles exportées avant l'envoi. Un contrat d'intégration CMake a cette forme :

```toml
format = 1

[package]
source = "registry"
registry = "vix"
publisher = "example"
name = "sample"
version = "1.0.1"

[integration]
type = "cmake-config"
config-name = "Sample"

[[exports]]
name = "core"
cmake-target = "Sample::core"
```

C'est un exemple de forme de manifeste, pas une version publiée. Une configuration CMake correspondante et une construction par un utilisateur doivent être vérifiées séparément.

Une bibliothèque native ne contenant que des en-têtes utilise une cible `interface` dans `vix.toml`, publie sa racine d'inclusion publique et associe une exportation à cette cible. Une bibliothèque compilée utilise `static` ou `shared` et déclare ses fichiers sources dans `vix.toml`. Construisez et testez tous les types de cibles publiés. Les conditions propres aux plateformes appartiennent au projet natif et aux sources du paquet, sous réserve de la grammaire réelle du manifeste ; `vix.package.toml` ne contient aucune affirmation générale de compatibilité entre plateformes que le Registre vérifierait indépendamment.

## Identité, versions et propriété

Les noms d'éditeurs et de paquets utilisent des lettres ASCII minuscules, des chiffres et des traits d'union internes isolés. Ils ne peuvent ni commencer ni se terminer par un trait d'union ni contenir des traits d'union consécutifs. L'identifiant du Registre logique peut contenir des composants valides séparés par des points. La version a trois composants numériques et un suffixe de préversion facultatif ; les zéros initiaux de composants numériques à plusieurs chiffres sont refusés. Le client et le serveur valident tous deux l'identité et la version. Les utilisateurs identifient un paquet du Registre par `publisher/package`, le Registre logique étant sélectionné séparément le cas échéant.

Le serveur du Registre utilise des espaces de noms d'éditeurs authentifiés. Les propriétaires et responsables d'un éditeur peuvent publier ; les autres membres ne le peuvent pas. La création des éditeurs et la gestion des membres passent par la plateforme du Registre, pas par la modification d'un manifeste de paquet. Le [Registre officiel](https://registry.vixcpp.com/) gère ces permissions. Ne déduisez pas la propriété d'un espace de noms d'un nom de dépôt GitHub identique.

Une nouvelle version constitue une nouvelle publication. Une version existante avec un contenu et un contrat identiques est signalée comme à jour ; avec un contenu différent, elle est refusée. Le serveur n'écrase pas la publication précédente. Le Registre possède des états autorisés du cycle de vie, tels que la dépréciation, le retrait de la sélection ordinaire et la révocation ; ils ne remplacent pas l'objet de contenu immuable. `vix publish` ne possède aucune option pour retirer ou écraser une version.

## Contenu inclus

Avant la soumission réseau, le CLI parcourt récursivement la racine du paquet, normalise l'arborescence obtenue et calcule un identifiant de contenu. Il exclut chaque composant de chemin nommé `.git` ou `.vix`. Il inclut les autres fichiers ordinaires, leur bit exécutable et les liens symboliques relatifs autorisés. Il refuse les entrées du système de fichiers non prises en charge et les cibles des liens symboliques qui sortent de la racine du paquet. Pour les racines d'inclusion natives, le parcours de liens symboliques et les liens symboliques à l'intérieur de ces racines sont refusés.

Le collecteur de publication examiné n'applique aucune règle générale `.gitignore` ni filtre automatique des fichiers secrets. En particulier, `vix.toml`, `vix.lock`, les autres fichiers cachés, la configuration locale, les données de test et les fichiers ordinaires sans rapport peuvent entrer dans l'objet du paquet s'ils restent à sa racine. L'auteur du paquet doit donc examiner l'arborescence avant de publier. Placez les identifiants d'authentification, la configuration privée et les éléments sans rapport hors de la racine de publication. La commande n'expose aucune option publique de simulation ou d'énumération de l'archive. Le collecteur exclut `.git` et `.vix` ; `vix.toml` et `vix.lock` restent admissibles à l'objet préparé.

La requête soumise contient l'identifiant du Registre, l'éditeur, le nom du paquet, la version, le contrat sérialisé, l'identifiant SHA-256 du contenu et l'objet canonique du paquet encodé en Base64. Elle utilise HTTPS sans suivi des redirections et avec vérification TLS active. Le Registre contrôle l'identifiant d'authentification, l'identité et la version, l'encadrement de l'objet canonique, son empreinte recalculée et la cohérence entre les contrats soumis et intégrés. Le serveur applique ses limites configurées de taille de publication et ses quotas par éditeur. Le Registre destinataire impose ses propres limites configurées ; consultez ses exigences actuelles plutôt que de supposer une taille maximale fixe pour l'envoi.

## Dépendances du paquet

Ajoutez les dépendances du paquet à `[[packages]]` dans `vix.package.toml`. Elles décrivent ce que les utilisateurs doivent résoudre ; leurs fichiers sources ne sont pas incorporés simplement parce qu'une dépendance est déclarée. Le `vix.lock` propre au paquet peut être inclus comme fichier ordinaire, mais le résolveur de l'utilisateur suit les exigences du contrat publié et crée son propre verrou. Le verrou de l'auteur n'impose pas aux projets en aval ses versions transitives sélectionnées.

Ce contrat complet déclare une dépendance du Registre avec un sélecteur compatible tout en exportant `core` :

```toml
format = 1

[package]
source = "registry"
registry = "vix"
publisher = "example"
name = "sample"
version = "1.0.1"

[[packages]]
alias = "other"
source = "registry"
registry = "vix"
publisher = "example"
name = "other"
requirement = { compatible = "1.0.0" }

[integration]
type = "native-vix"
include-roots = ["include"]

[[exports]]
name = "core"
project-target = "sample_core"
```

L'analyseur accepte des dépendances du Registre avec une sélection `exact` ou `compatible` et des dépendances Git avec une sélection de révision `commit`, `tag` ou `branch`. L'exportation d'un paquet qui utilise une dépendance doit déclarer son alias dans le contrat du paquet. Un paquet déclaré peut néanmoins être indisponible ou incompatible au moment où un utilisateur le résout ; la publication ne garantit pas la disponibilité future de sa source. Ce manifeste de dépendances a passé la vérification locale préalable à la publication du CLI installé. Il n'a pas été soumis, et l'existence d'un paquet publié `example/other` n'est pas affirmée.

## Autorisation et configuration

Sans `publishing.toml` explicite et avec `registry = "vix"`, le CLI sélectionne l'autorité de publication officielle. Dans un terminal interactif sans jeton, il lance l'autorisation par navigateur, affiche une URL HTTPS et un code court, puis attend l'approbation jusqu'à dix minutes. Le protocole d'autorisation prévoit l'approbation, le refus, l'expiration et les autorisations à usage unique. L'autorisation est liée au Registre, à l'éditeur, au paquet, à la version et à l'empreinte du contenu. L'utilisateur doit déjà avoir la permission de publier pour cet éditeur ; la seule connexion au compte n'approuve pas la publication.

Pour la CI, définissez `VIX_REGISTRY_TOKEN` dans l'environnement du processus avec un jeton limité délivré par le Registre. Ces jetons peuvent expirer et être limités à certains éditeurs ou paquets. Traitez leur valeur brute comme un secret. Le CLI ne l'écrit pas dans le manifeste. Si `CI` est défini sans jeton, il refuse l'autorisation interactive. N'affichez pas les jetons et ne les placez pas sous contrôle de version. Une annulation, une expiration ou un refus dans le navigateur laisse la version non publiée, **sauf** si une requête ultérieure a déjà été acceptée ; après une interruption réseau au résultat incertain, consultez le Registre avant de réessayer.

Pour un Registre privé, [`publishing.toml`](/docs/toolchain/manifests/publishing-toml/) sélectionne une adresse de base HTTPS de publication et nomme une variable d'environnement contenant le jeton :

```toml
format = 1

[registries.private]
endpoint = "https://registry.example"
token_env = "VIX_PRIVATE_REGISTRY_TOKEN"
```

Cet exemple montre la forme de configuration acceptée, pas un service opérationnel à `registry.example`. `VIX_PUBLISH_CONFIG` remplace la découverte de la configuration ; sinon le CLI utilise `$XDG_CONFIG_HOME/vix/publishing.toml` lorsque cette variable est définie, ou `$HOME/.config/vix/publishing.toml` si elle ne l'est pas. Une configuration explicitement indiquée mais absente ou invalide constitue une erreur. Si une configuration existe, elle remplace le choix implicite de destination officielle et doit donc contenir le Registre logique déclaré par le paquet. [`registries.toml`](/docs/toolchain/manifests/registries-toml/) sert à la confiance lors de l'acquisition et au routage des métadonnées ; il est distinct de la destination de publication et de la source d'identifiants d'authentification.

## Publier avec l'autorisation par navigateur

Après avoir examiné l'arborescence du paquet et effectué la construction et les tests applicables, lancez `vix publish` à la racine du paquet. Si le Registre officiel est choisi sans jeton non interactif, le CLI demande une autorisation de courte durée liée au Registre logique, à l'éditeur, au paquet, à la version et à l'empreinte du contenu. Il affiche une URL HTTPS et un code court, puis attend l'approbation jusqu'à dix minutes. L'éditeur ouvre la [page d'autorisation officielle](https://registry.vixcpp.com/authorize), se connecte si nécessaire, examine les détails exacts de la publication et l'approuve ou la refuse explicitement. La connexion seule n'autorise pas la publication ; le compte doit avoir la permission requise pour l'espace de noms de l'éditeur.

Le CLI soumet les octets préparés uniquement après réception d'une autorisation de publication à usage unique. Le refus, l'expiration, l'annulation ou une autorisation déjà consommée empêchent cette tentative d'avancer. Après la soumission, la confirmation du Registre et son enregistrement de version constituent la preuve de publication. Une réponse interrompue peut laisser l'acceptation incertaine ; examinez la page du paquet dans le Registre avant de réessayer. Une version existante identique peut être signalée comme à jour, tandis qu'un contenu différent ne peut pas écraser la publication existante.

Pour l'automatisation, fournissez `VIX_REGISTRY_TOKEN` sous forme de variable d'environnement secrète avec un jeton du Registre de portée appropriée. Si `CI` est défini, le CLI ne lance pas l'autorisation interactive sans jeton. Ne placez pas les jetons dans `vix.toml`, `vix.package.toml`, les transcriptions de l'interpréteur de commandes ou le contrôle de version. Les adresses des Registres privés et les noms des variables d'environnement contenant les jetons sont configurés dans [`publishing.toml`](/docs/toolchain/manifests/publishing-toml/).

Après l'acceptation d'une version, les utilisateurs la sélectionnent par `publisher/package` avec [`vix add`](/docs/toolchain/commands/add/), vérifient les métadonnées signées du Registre, acquièrent le contenu par empreinte avec [`vix install`](/docs/toolchain/commands/install/) et construisent leur cible native. Le verrou de l'auteur n'impose pas les sélections transitives d'un projet en aval. Vérifiez les exportations et la version publiées dans le Registre avant d'écrire le code utilisateur ; ne supposez pas qu'un identifiant ou une version de paquet d'exemple existe.

## Comportement en cas d'échec

La publication valide la racine du paquet, `vix.package.toml`, l'identité, la version, l'intégration, les exportations, les fichiers inclus et le contenu avant la soumission. Des manifestes absents ou mal formés, des noms invalides, des racines d'inclusion absentes, des contrats de publication de source Git non pris en charge et une autorisation indisponible produisent [`error[P0000]`](/docs/diagnostics/P0000/) avec un message précisant la précondition échouée. Un argument positionnel non pris en charge produit [`error[A0000]`](/docs/diagnostics/A0000/). Ces codes génériques couvrent plusieurs échecs de publication ; lisez le message et les notes au lieu de leur attribuer une cause unique.

Avec `CI=1` et sans jeton de publication, un paquet valide a atteint la vérification préalable de l'autorisation sans pouvoir être publié. Le diagnostic observé était :

```console
$ vix publish
error[P0000]: interactive authorization is disabled in CI; configure a publication token
```

Cet échec survient avant l'envoi et ne modifie pas les manifestes du projet. En session interactive, terminez l'autorisation par navigateur ; pour la CI, configurez un jeton limité délivré par le Registre. Les échecs TLS nécessitent une correction de la confiance envers les certificats, pas la désactivation de la vérification. Un refus de permission exige l'autorisation de l'éditeur. Une version en double dont le contenu diffère exige une nouvelle version, pas une option de forçage. Si la requête a pu atteindre le Registre mais que la réponse s'est perdue, vérifiez l'enregistrement de la version avant de réessayer ; ne supposez pas qu'une réponse perdue signifie un refus.

## Options publiques

| Option | Effet |
|---|---|
| [`--help`](#help) | Afficher l'aide sans soumettre de paquet. |
| [`--verbose`](#verbose) | Inclure l'identifiant du contenu soumis dans la sortie de réussite. |
| [`--quiet`](#quiet) | Masquer la sortie de réussite ordinaire ; les échecs produisent encore des diagnostics. |

### `--help`

`vix help publish` et `vix publish --help` affichent la syntaxe publique ci-dessus. L'aide est traitée avant la préparation du paquet.

### `--verbose`

Cette option globale augmente la sortie de la commande. Après une publication réussie, celle-ci affiche `Content sha256:...` en plus de la ligne de résultat. Elle n'affiche pas les identifiants d'authentification.

### `--quiet`

Cette option globale masque les messages ordinaires de progression et de réussite. Elle ne change ni les octets du paquet, ni l'autorisation, ni l'acceptation par le serveur. L'implémentation présente toujours les diagnostics d'échec. Une sortie silencieuse ne prouve pas qu'une publication a réussi ; consultez le code de sortie et, si nécessaire, l'enregistrement de version dans le Registre.

## Code source

- [PublishCommand.cpp: utilisation et répartition publiques](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/PublishCommand.cpp)
- [PackagePublication.cpp: préparation du paquet, autorisation et envoi HTTPS](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/PackagePublication.cpp)
- [TomlParser.cpp: analyse et sérialisation du contrat du paquet](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/TomlParser.cpp)
- [Validation.cpp: identité du paquet, métadonnées, racines d’inclusion et exportations](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/Validation.cpp)
- [Registry.cpp: publication côté serveur et mise à jour des métadonnées signées](https://github.com/vixcpp/registry-server/blob/f7709754aece49e0014bcde7d5dd914cf8b550a0/src/Registry.cpp)
- [PlatformAuthorizations.cpp: autorisations de publication dans le navigateur](https://github.com/vixcpp/registry-server/blob/f7709754aece49e0014bcde7d5dd914cf8b550a0/src/PlatformAuthorizations.cpp)

## Documentation associée

- [`vix add`](/docs/toolchain/commands/add/)
- [`vix install`](/docs/toolchain/commands/install/)
- [`vix update`](/docs/toolchain/commands/update/)
- [`vix build`](/docs/toolchain/commands/build/)
- [Dépendances](/docs/toolchain/dependencies/)
- [Registre](/docs/toolchain/registry/)
- [`vix.toml`](/docs/toolchain/manifests/vix-toml/)
- [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/)
- [`vix.lock`](/docs/toolchain/manifests/vix-lock/)
- [`registries.toml`](/docs/toolchain/manifests/registries-toml/)
- [`publishing.toml`](/docs/toolchain/manifests/publishing-toml/)
- [Diagnostics](/docs/diagnostics/)

## External resources

- [Registre officiel Vix](https://registry.vixcpp.com/)
