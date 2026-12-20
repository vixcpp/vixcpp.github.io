# Documentation

Cette page donne accès à la documentation publiée de Vix.cpp. La version stable actuelle est [Vix 3.0.2](/releases/v3.0.2/). La section [Apprendre](/learn/) propose un parcours dans le modèle de programmation. Les pages ci-dessous décrivent les interfaces publiques, les commandes, les formats de configuration, les limites propres aux plateformes et les identités de diagnostic. Certains exemples proviennent de versions de développement antérieures : leur contexte d'exécution est indiqué séparément du comportement de la version actuelle.

Chaque section a son rôle. Le [Standard](/docs/standard/) et les [Domaines](/docs/domains/) expliquent les concepts de programmation et les comportements. La [référence des API](/docs/reference/) documente chaque symbole public. Les [spécifications](/docs/specifications/) définissent les contrats plus généraux lorsqu'ils existent. L'[inventaire de couverture](/docs/reference/coverage/) indique ce qui a été examiné ; les brouillons non publiés ne constituent pas des contrats publics.

## Premiers pas et installation

- [Installer Vix](/docs/installation/) à partir d'une distribution hôte publiée et de son SDK correspondant.
- [Vérifier une version](/docs/installation/verification/) avant d'utiliser une archive dans un environnement de développement.
- [Faire évoluer une installation existante](/docs/installation/migration/) en tenant compte des limites entre versions.
- [Exécuter un premier programme](/learn/first-program/) à partir d'un seul fichier C++, puis [créer un projet natif](/learn/first-project/).

Les [termes relatifs à l'état technique](/docs/statuses/) expliquent les indications de comportement, de qualification et de capacité utilisées dans les tableaux des versions et des API. Les [règles du projet](/docs/project/) définissent séparément la numérotation des versions, la compatibilité et la maintenance.

La page [Téléchargements](/downloads/) répertorie les artefacts disponibles. La [présentation du Toolchain](/docs/toolchain/) explique comment la CLI installée utilise son SDK et un compilateur C++ externe.

## Standard

La [présentation du Standard](/docs/standard/) introduit les contrats communs aux Domaines. Consultez [résultats et erreurs](/docs/standard/results-errors/) pour les opérations susceptibles d'échouer, [achèvement et annulation](/docs/standard/completion-cancellation/) pour la durée de vie des opérations, et [temps et échéances](/docs/standard/time/) pour les horloges et les contraintes temporelles. [Entrées et sorties](/docs/standard/input-output/) et [arguments](/docs/standard/arguments/) concernent les interactions ordinaires d'un programme. La [référence du Standard](/docs/reference/standard/) décrit les identités publiques examinées.

## Domaines

La [présentation des Domaines](/docs/domains/) explique comment chaque capacité s'appuie sur les contrats du Standard. Choisissez le guide correspondant :

| Domaine | Pour commencer |
| --- | --- |
| Files | [Concepts](/docs/domains/files/) et [référence des API](/docs/reference/files/). |
| Process | [Concepts](/docs/domains/process/) et [référence des API](/docs/reference/process/). |
| Network | [Concepts](/docs/domains/network/) et [référence des API](/docs/reference/network/). |
| Concurrency | [Concepts](/docs/domains/concurrency/) et [référence des API](/docs/reference/concurrency/). |
| TLS | [Concepts](/docs/domains/tls/) et [référence des API](/docs/reference/tls/). |
| HTTP | [Concepts](/docs/domains/http/) et [référence des API](/docs/reference/http/). |

Chaque Domaine possède ses propres limites d'exécution, de propriété des ressources et de plateforme. Avant d'utiliser une référence d'API dans un programme concurrent, durable ou sensible à la sécurité, lisez le chapitre conceptuel correspondant.

## Toolchain et référence des commandes

Le [Toolchain](/docs/toolchain/) crée et exploite des projets C++ natifs. La section [système de construction](/docs/toolchain/build-system/) décrit le moteur natif et les systèmes de compatibilité. L'[index des commandes](/docs/toolchain/commands/) répertorie les commandes publiées et les [options globales](/docs/toolchain/commands/global/).

Pour le travail courant, consultez [`vix new`](/docs/toolchain/commands/new/), [`vix init`](/docs/toolchain/commands/init/), [`vix build`](/docs/toolchain/commands/build/), [`vix run`](/docs/toolchain/commands/run/), [`vix dev`](/docs/toolchain/commands/dev/), [`vix test`](/docs/toolchain/commands/test/) et [`vix fmt`](/docs/toolchain/commands/fmt/). La page [`vix add`](/docs/toolchain/commands/add/) suit une dépendance depuis sa déclaration jusqu'à la construction native.

Les commandes [`vix remove`](/docs/toolchain/commands/remove/), [`vix install`](/docs/toolchain/commands/install/) et [`vix update`](/docs/toolchain/commands/update/) gèrent les dépendances déclarées. [`vix publish`](/docs/toolchain/commands/publish/) sert à publier un paquet ; [`vix upgrade`](/docs/toolchain/commands/upgrade/) décrit le parcours de mise à niveau qualifié.

## Fichiers de projet et dépendances

L'[index des manifestes](/docs/toolchain/manifests/) distingue les fichiers de projet, de paquet, de verrouillage, de Registry et de plugin :

- [`vix.toml`](/docs/toolchain/manifests/vix-toml/) déclare les cibles et les exigences d'un projet natif.
- [`vix.lock`](/docs/toolchain/manifests/vix-lock/) enregistre le graphe des paquets résolus.
- [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/) déclare les exportations et les exigences propres à un paquet.
- [`registries.toml`](/docs/toolchain/manifests/registries-toml/) configure les emplacements logiques des Registry et la confiance qui leur est accordée.

La [gestion des dépendances](/docs/toolchain/dependencies/) traite des sources Git et Registry, de la résolution, du contenu verrouillé et de l'utilisation des cibles. Le [guide du Registry](/docs/toolchain/registry/) couvre les métadonnées signées, la publication, la confiance et les limites du cycle de vie. La section [distributions et détection du SDK](/docs/toolchain/distributions/) explique comment la CLI trouve les composants compatibles.

## Référence des API et diagnostics

L'[entrée de la référence](/docs/reference/) mène aux pages de chaque fonction, méthode, type, énumération et erreur du Standard et des Domaines publiés. L'[inventaire de couverture](/docs/reference/coverage/) associe les en-têtes et les interfaces de la CLI examinés au degré actuel de leur documentation.

L'[index des diagnostics](/docs/diagnostics/) renvoie à chaque identité. La [classification](/docs/diagnostics/classification/) explique comment les éléments observés y sont associés ; la [présentation](/docs/diagnostics/presentation/) décrit les messages, les notes et les emplacements dans le code source.

## Spécifications et plateformes

Les [spécifications](/docs/specifications/) distinguent le contenu normatif des documents d'ingénierie. Les [plateformes prises en charge](/docs/platforms/) différencient les distributions hôtes publiées, les SDK cibles et les opérations effectivement qualifiées sur chaque plateforme. Avant de compter sur un comportement qui dépend du système d'exploitation, du compilateur, du SDK ou du système de fichiers, consultez la section consacrée à la plateforme dans le Domaine ou la commande concernés.
