# `vix.package.toml`

`vix.package.toml` décrit l'identité d'un paquet, son modèle d'intégration, ses exportations et ses dépendances propres. Il est distinct de `vix.toml`, qui construit les cibles natives du paquet. Un paquet natif de format 1 nécessite les deux fichiers à la racine du dépôt. Son exportation publique associe un nom stable destiné aux utilisateurs du paquet à une véritable cible du projet.

```toml
format = 1

[package]
source = "registry"
registry = "vix"
publisher = "example"
name = "math"
version = "1.0.0"
description = "Small C++ arithmetic library"
license = "MIT"
repository = "https://github.com/example/math"
keywords = ["math", "library"]

[integration]
type = "native-vix"
include-roots = ["include"]

[[exports]]
name = "core"
project-target = "math"
```

## Identité et métadonnées

`format` doit valoir `1`. Pour publier dans un Registre, `[package]` exige `source = "registry"`, un `registry` logique, `publisher`, `name` et une `version` immuable. Les champs facultatifs `description`, `license`, `repository`, `homepage` et `keywords` font partie du contenu vérifié de cette version précise. Une métadonnée absente reste absente du catalogue ; le Registre ne l'invente pas.

La description occupe une seule ligne d'au plus 240 octets. La licence accepte une expression SPDX d'au plus 256 octets ; la validation syntaxique ne prouve pas indépendamment que la licence nommée est juridiquement applicable. Le dépôt et la page d'accueil doivent être des URL HTTP ou HTTPS sans identifiants intégrés et d'au plus 2 048 octets. Douze mots-clés uniques au maximum sont admis ; chacun est un identifiant ASCII minuscule d'au plus 32 octets, composé de lettres, de chiffres ou de `-`.

Pour un paquet Git, `[package]` contient uniquement `source = "git"` ; son identité exacte découle du dépôt et du commit résolus. Les entrées facultatives `[[packages]]` utilisent les mêmes formes de dépendance que `vix.toml` et permettent des dépendances transitives provenant de sources différentes.

## Intégration et exportations

`[integration].type = "native-vix"` exige `include-roots`, un tableau de répertoires normalisés relatifs au paquet. Chaque racine doit exister, rester dans le paquet, ne pas chevaucher les autres racines et ne traverser aucun lien symbolique ni en contenir dans son arborescence publiée. Chaque entrée `[[exports]]` exige un `name` unique en minuscules et un `project-target` désignant une cible de `vix.toml`. Le paquet ne peut pas exporter une cible que le projet natif ne définit pas.

L'intégration de compatibilité `type = "cmake-config"` exige plutôt `config-name` ; chaque exportation utilise `cmake-target` au lieu de `project-target`. Cette voie conserve la sémantique des paquets CMake externes. Le moteur natif ne devine pas le comportement d'une configuration CMake arbitraire ; un graphe qui exige explicitement une telle exportation choisit la voie de compatibilité CMake avant la compilation.

La publication valide le contenu du paquet et écrit une version immuable signée à travers le protocole du Registre. Consultez la [publication dans le Registre](/docs/toolchain/registry/) pour les règles d'autorisation, d'intégrité et de cycle de vie.

## Référence des champs

| Champ | Type et exigence | Signification |
| --- | --- | --- |
| `format` | Entier `1` obligatoire | Version de la grammaire du contrat du paquet. |
| `[package].source` | `registry` ou `git` obligatoire | Modèle d'identité d'acquisition. |
| `[package].registry`, `publisher`, `name`, `version` | Chaînes obligatoires pour une source Registre ; interdites pour Git | Identité immuable de version du Registre. |
| `[package].description` | Chaîne facultative d'une ligne, 240 octets au maximum, Registre uniquement | Description propre à la version. |
| `[package].license` | Expression SPDX facultative, 256 octets au maximum, Registre uniquement | Licence déclarée ; aucun audit juridique n'est implicite. |
| `[package].repository`, `homepage` | URL HTTP(S) facultatives, 2 048 octets au maximum, Registre uniquement | Liens déclarés vers la source et le projet, sans identifiants intégrés. |
| `[package].keywords` | Tableau facultatif d'au plus 12 identifiants ASCII minuscules uniques, Registre uniquement | Mots-clés recherchables propres à la version. |
| `[[packages]]` | Tables de dépendances facultatives | Dépendances transitives Git ou Registre, avec les mêmes formes propres aux sources que `vix.toml`. |
| `[integration].type` | `native-vix` ou `cmake-config` obligatoire | Détermine l'interprétation des exportations. |
| `[integration].include-roots` | Tableau de chaînes obligatoire pour `native-vix` | Racines d'inclusion publiées et normalisées à l'intérieur du paquet. |
| `[integration].config-name` | Chaîne obligatoire pour `cmake-config` | Identité de configuration d'un paquet CMake externe. |
| `[[exports]].name` | Nom unique en minuscules obligatoire | Exportation publique sélectionnée par les utilisateurs. |
| `[[exports]].project-target` | Obligatoire pour `native-vix` ; interdit pour `cmake-config` | Cible native nommée dans le `vix.toml` du paquet. |
| `[[exports]].cmake-target` | Obligatoire pour `cmake-config` ; interdit pour `native-vix` | Nom de cible CMake externe. |

L'analyseur refuse les champs inconnus et les champs propres à une source placés dans la mauvaise table. Un paquet ne peut pas changer discrètement de modèle d'intégration en ajoutant un second ensemble de champs d'exportation. Les URL du dépôt et de la page d'accueil sont des déclarations de l'éditeur, pas une autorité d'authentification distincte pour l'acquisition du paquet.

## Champs des dépendances propres au paquet

Les tables facultatives `[[packages]]` décrivent les dépendances du paquet lui-même. Un utilisateur qui résout ce paquet doit les inclure dans le même graphe que ses propres racines. Chaque entrée possède `alias` et `source` locaux au projet. Une source Registre exige `registry`, `publisher`, `name` et une table `requirement` contenant exactement un champ parmi `exact` et `compatible`. Une source Git exige `repository` et une table `revision` contenant exactement un champ parmi `commit`, `tag` et `branch`. Les alternatives propres à chaque source sont exclusives : une version du Registre n'est pas une révision Git, et une branche Git n'est pas une version du Registre.

Ce sont les mêmes champs syntaxiques de dépendance que dans [`vix.toml`](/docs/toolchain/manifests/vix-toml/). La résolution enregistre les versions et commits exacts sélectionnés, les empreintes du contenu et les arêtes du graphe dans le verrou de l'utilisateur. La publication du paquet vérifie le contrat déclaré et son contenu ; elle ne donne pas à une URL de paquet modifiable autorité sur une version déjà publiée.

## Recherche par chemin de champ

Les entrées de métadonnées du Registre sont des déclarations liées à une version immuable du paquet. Les tables de sélection des dépendances utilisent exactement un sélecteur autorisé ; les alternatives propres aux sources ne se mélangent pas.

| Chemin du champ | Valeur | Contrat |
| --- | --- | --- |
| <a id="field-exports"></a>[`exports`](#field-exports) | tableau de tables | Exportations publiques obligatoires du paquet ; chaque nom correspond à une cible d'intégration. |
| <a id="field-exports-cmake-target"></a>[`exports.cmake-target`](#field-exports-cmake-target) | chaîne | Cible CMake sélectionnée par cette exportation pour `cmake-config`. |
| <a id="field-exports-name"></a>[`exports.name`](#field-exports-name) | chaîne | Nom d'exportation unique destiné aux utilisateurs du paquet. |
| <a id="field-exports-project-target"></a>[`exports.project-target`](#field-exports-project-target) | chaîne | Cible du `vix.toml` du paquet pour `native-vix`. |
| <a id="field-format"></a>[`format`](#field-format) | entier | Version obligatoire `1` de la grammaire du paquet. |
| <a id="field-integration"></a>[`integration`](#field-integration) | table | Modèle d'intégration obligatoire pour les exportations du paquet. |
| <a id="field-integration-config-name"></a>[`integration.config-name`](#field-integration-config-name) | chaîne | Nom de configuration CMake pour `cmake-config`. |
| <a id="field-integration-include-roots"></a>[`integration.include-roots`](#field-integration-include-roots) | tableau de chemins relatifs | Racines d'inclusion publiées et normalisées pour `native-vix`. |
| <a id="field-integration-type"></a>[`integration.type`](#field-integration-type) | `native-vix` ou `cmake-config` | Choix obligatoire entre modèle d'exportation de cible native et de cible CMake externe. |
| <a id="field-package"></a>[`package`](#field-package) | table | Identité obligatoire du paquet et métadonnées facultatives de version du Registre. |
| <a id="field-package-description"></a>[`package.description`](#field-package-description) | chaîne d'une ligne | Description facultative de version du Registre, 240 octets au maximum. |
| <a id="field-package-homepage"></a>[`package.homepage`](#field-package-homepage) | URL HTTP(S) | Page d'accueil facultative de la version du Registre, 2 048 octets au maximum et sans identifiants. |
| <a id="field-package-keywords"></a>[`package.keywords`](#field-package-keywords) | tableau de chaînes | Termes de recherche facultatifs de la version du Registre : 12 mots-clés ASCII minuscules uniques au maximum, chacun d'au plus 32 octets. |
| <a id="field-package-license"></a>[`package.license`](#field-package-license) | chaîne d'expression SPDX | Expression de licence facultative de la version du Registre, 256 octets au maximum ; l'applicabilité juridique relève toujours de l'éditeur. |
| <a id="field-package-name"></a>[`package.name`](#field-package-name) | chaîne | Nom obligatoire du paquet du Registre ; absent pour une identité de paquet Git. |
| <a id="field-package-publisher"></a>[`package.publisher`](#field-package-publisher) | chaîne | Espace de noms obligatoire de l'éditeur du Registre ; absent pour une identité Git. |
| <a id="field-package-registry"></a>[`package.registry`](#field-package-registry) | chaîne | Identifiant obligatoire du Registre logique ; absent pour une identité Git. |
| <a id="field-package-repository"></a>[`package.repository`](#field-package-repository) | URL HTTP(S) | Lien facultatif vers le dépôt source de la version du Registre, 2 048 octets au maximum et sans identifiants. |
| <a id="field-package-source"></a>[`package.source`](#field-package-source) | `registry` ou `git` | Modèle de source obligatoire ; détermine les champs d'identité et de métadonnées admis. |
| <a id="field-package-version"></a>[`package.version`](#field-package-version) | chaîne de version | Version immuable obligatoire du Registre ; l'identité Git dépend plutôt du dépôt et du commit résolu. |
| <a id="field-packages"></a>[`packages`](#field-packages) | tableau de tables | Dépendances transitives facultatives propres au paquet. |
| <a id="field-packages-alias"></a>[`packages.alias`](#field-packages-alias) | chaîne | Alias unique local au paquet employé par cette dépendance. |
| <a id="field-packages-name"></a>[`packages.name`](#field-packages-name) | chaîne | Nom du paquet du Registre pour cette dépendance. |
| <a id="field-packages-publisher"></a>[`packages.publisher`](#field-packages-publisher) | chaîne | Éditeur du Registre pour cette dépendance. |
| <a id="field-packages-registry"></a>[`packages.registry`](#field-packages-registry) | chaîne | Identifiant du Registre logique pour cette dépendance. |
| <a id="field-packages-repository"></a>[`packages.repository`](#field-packages-repository) | chaîne | Adresse du dépôt Git d'une dépendance Git. |
| <a id="field-packages-requirement"></a>[`packages.requirement`](#field-packages-requirement) | table | Sélecteur de version du Registre : exactement un champ parmi `exact` et `compatible`. |
| <a id="field-packages-requirement-compatible"></a>[`packages.requirement.compatible`](#field-packages-requirement-compatible) | chaîne de version | Sélecteur de version compatible du Registre. |
| <a id="field-packages-requirement-exact"></a>[`packages.requirement.exact`](#field-packages-requirement-exact) | chaîne de version | Sélecteur de version exacte du Registre. |
| <a id="field-packages-revision"></a>[`packages.revision`](#field-packages-revision) | table | Sélecteur de révision Git : exactement un champ parmi `branch`, `tag` et `commit`. |
| <a id="field-packages-revision-branch"></a>[`packages.revision.branch`](#field-packages-revision-branch) | chaîne | Sélecteur de branche Git, résolu en commit lors du verrouillage. |
| <a id="field-packages-revision-commit"></a>[`packages.revision.commit`](#field-packages-revision-commit) | identifiant complet d'objet Git | Sélecteur exact de commit Git. |
| <a id="field-packages-revision-tag"></a>[`packages.revision.tag`](#field-packages-revision-tag) | chaîne | Sélecteur d'étiquette Git, résolu en commit lors du verrouillage. |
| <a id="field-packages-source"></a>[`packages.source`](#field-packages-source) | `registry` ou `git` | Source d'acquisition obligatoire de cette dépendance. |

## Code source

- [TomlParser.cpp : analyse des champs du manifeste de paquet](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/TomlParser.cpp)

## Documentation associée

- [Référence des manifestes](/docs/toolchain/manifests/)
