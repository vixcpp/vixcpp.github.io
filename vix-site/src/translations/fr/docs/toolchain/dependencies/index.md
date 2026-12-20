# Dépendances et paquets

Un projet Vix déclare les paquets dont il a besoin, verrouille les sélections exactes et utilise les exportations des paquets dans ses cibles de construction. Les paquets peuvent provenir de dépôts Git ou d'un Registre configuré. Exécutez les commandes ci-dessous depuis le répertoire d'un projet natif contenant [`vix.toml`](/docs/toolchain/manifests/vix-toml/).

## Ajouter une dépendance

[`vix add`](/docs/toolchain/commands/add/) ajoute une dépendance directe à [`vix.toml`](/docs/toolchain/manifests/vix-toml/) et résout le graphe dans [`vix.lock`](/docs/toolchain/manifests/vix-lock/). La commande n'installe pas le contenu du paquet et ne construit pas le projet. Remplacez les paramètres fictifs ci-dessous par une véritable identité de paquet ou URL de dépôt.

### Depuis Git

```console
vix add <git-url>
vix add <git-url> --tag <tag>
vix add <git-url> --commit <object-id>
```

Sans sélecteur, Vix découvre la branche par défaut du dépôt. Vous pouvez aussi choisir une branche nommée avec `--branch <name>`. Une étiquette ou une branche est résolue en commit complet dans le verrou ; `--commit` exige un identifiant complet d'objet Git en minuscules. La source doit être un dépôt Git contenant un [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/) valide et des cibles exportées. Un simple répertoire local ou une archive arbitraire n'est pas une source pour `vix add`. Une URL Git `file:///` est acceptée pour les dépôts locaux.

### Depuis un Registre

```console
vix add <publisher>/<package>
vix add <publisher>/<package> --version exact=<version>
vix add <publisher>/<package> --version compatible=<version>
```

L'identité associe le Registre logique à `publisher/package`. Utilisez `--registry <id>` si le paquet appartient à un Registre configuré autre que le Registre `vix` par défaut. Sans `--version`, Vix sélectionne une publication stable admissible et enregistre un minimum compatible. `exact=` demande une version précise ; `compatible=` autorise les versions stables admissibles dans les limites de compatibilité de Vix. Une préversion exacte peut être nommée explicitement. Consultez les [règles de sélection des versions](/docs/toolchain/commands/add/#version-selection-and-dependency-resolution).

La sélection depuis un Registre exige des métadonnées accessibles et une autorité de signature authentifiée. Vix 3.0.2 intègre l'ancre publique de confiance pour la récupération du Registre officiel ; un CLI nouvellement installé n'a pas besoin d'un [`registries.toml`](/docs/toolchain/manifests/registries-toml/) créé par l'utilisateur pour ce service. Les Registres privés exigent toujours une configuration de confiance vérifiée indépendamment. L'impossibilité de joindre ou d'authentifier une adresse empêche la résolution en ligne ; elle ne prouve pas que le paquet n'existe pas. Le [guide du Registre](/docs/toolchain/registry/) décrit le routage, la confiance, les états du cycle de vie et la publication.

## Utiliser un paquet dans un projet

L'identité d'un paquet nomme sa source. Un **alias** du projet nomme cette dépendance dans [`vix.toml`](/docs/toolchain/manifests/vix-toml/). Une **exportation** nomme une bibliothèque ou une interface rendue disponible par le paquet. Ajouter la dépendance ne lie pas toutes les exportations à toutes les cibles du projet.

Si le projet possède exactement une cible exécutable et le paquet exactement une exportation native, [`vix add`](/docs/toolchain/commands/add/) peut associer l'exportation automatiquement. Dans les autres cas, ajoutez une entrée [`[[targets.package-uses]]`](/docs/toolchain/manifests/vix-toml/#field-targets-package-uses) sous la cible qui l'utilise. Ce fragment illustre l'emplacement et la syntaxe ; `publisher/math-lib` est un paramètre fictif, sans prétendre que le paquet existe :

```toml
format = 1

[project]
name = "calculator"

[[packages]]
alias = "math"
source = "registry"
registry = "vix"
publisher = "publisher"
name = "math-lib"
requirement = { exact = "1.0.0" }

[[targets]]
name = "app"
kind = "executable"
sources = ["src/main.cpp"]

[[targets.package-uses]]
package = "math"
target = "core"
visibility = "private"
```

Ici, `math` est l'alias local, `core` l'exportation du paquet et `app` la cible du projet qui l'utilise. `private` limite l'utilisation à `app`. Une cible de bibliothèque peut employer `public` pour transmettre une exigence à ses utilisateurs ; les cibles exécutables acceptent les utilisations privées de paquets. L'auteur du paquet définit ses exportations dans [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/). Vérifiez les noms réels des exportations avant de modifier le manifeste.

Le CLI 3.0.1 publié construit un graphe vérifié pour les paquets natifs sur sa voie du moteur Linux x86-64. Les autres hôtes natifs publiés utilisent le moteur de compatibilité CMake généré. L'utilisation explicite d'une exportation `cmake-config` sélectionne également cette voie de compatibilité et exige CMake et Ninja. Un manifeste valide ne prouve pas à lui seul qu'un paquet se compile ou se lie dans votre environnement. Consultez le [guide du système de construction](/docs/toolchain/build-system/) pour les limites des moteurs.

## Installer le graphe verrouillé

[`vix install`](/docs/toolchain/commands/install/) acquiert et matérialise le graphe exact de [`vix.lock`](/docs/toolchain/manifests/vix-lock/). La commande vérifie le contenu sélectionné. Elle ne choisit pas de versions plus récentes, ne modifie pas le manifeste et ne compile aucune cible. Depuis un projet doté d'un verrou à jour :

```console
vix install
vix build
vix run
```

[`vix build`](/docs/toolchain/commands/build/) construit les cibles nécessaires du paquet et du projet. [`vix run`](/docs/toolchain/commands/run/) construit ensuite si nécessaire et lance l'exécutable sélectionné. Si le projet déclare des dépendances mais que son verrou manque ou ne correspond plus à `vix.toml`, lancez [`vix update`](/docs/toolchain/commands/update/) pour résoudre le graphe déclaré, examinez le nouveau verrou, puis installez-le. Install ne répare pas silencieusement un verrou périmé.

## Mettre à jour ou supprimer une dépendance

[`vix update`](/docs/toolchain/commands/update/) résout de nouveau **toutes** les dépendances déclarées et écrit les nouvelles sélections dans [`vix.lock`](/docs/toolchain/manifests/vix-lock/) ; il ne met pas à jour le CLI Vix. La commande publique n'a aucun sélecteur par paquet. Une exigence exacte du Registre reste sur sa version indiquée. Une exigence compatible, une branche Git ou une étiquette Git peuvent sélectionner une autre version ou un autre commit admissible si la source a changé. Examinez les différences du verrou, puis installez, construisez et testez le projet :

```console
vix update
vix install
vix build
vix test
```

[`vix test`](/docs/toolchain/commands/test/) lance les tests inscrits du projet. Si vous avez besoin d'une autre exigence exacte, modifiez délibérément le manifeste et lancez `vix update` ; répéter `vix add` ne remplace pas une racine existante portant le même alias.

[`vix remove`](/docs/toolchain/commands/remove/) supprime une dépendance **directe** et détache ses utilisations par les cibles. Fournissez l'identité employée par cette racine :

```console
vix remove <publisher>/<package>
vix remove <git-url>
```

Utilisez `--registry <id>` pour une identité de Registre différente de celle par défaut. La suppression élague les nœuds du verrou qui ne sont plus accessibles depuis aucune racine. Elle conserve un paquet transitif encore nécessaire à une autre racine et ne supprime ni le contenu des paquets en cache ni les fichiers sources C++. Après avoir supprimé un paquet, modifiez les sources et les déclarations de cibles qui dépendaient de ses exportations, puis construisez et testez.

## Fichiers de projet et de paquet

| Fichier | Responsabilité | Responsable de sa maintenance |
| --- | --- | --- |
| [`vix.toml`](/docs/toolchain/manifests/vix-toml/) | Déclare les cibles du projet, les dépendances directes et les utilisations des exportations des paquets. | Auteur du projet ; `vix add` et `vix remove` peuvent aussi le modifier. |
| [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/) | Déclare l'identité, les exportations, l'intégration et les dépendances propres à un paquet. | Auteur du paquet. Un utilisateur ordinaire n'a pas besoin d'en créer un. |
| [`vix.lock`](/docs/toolchain/manifests/vix-lock/) | Enregistre les versions ou commits exacts sélectionnés, les identités des sources, les empreintes du contenu et les arêtes de dépendance. | Généré par Vix ; examinez-le et conservez-le dans le dépôt, sans modifier manuellement les identités ou les empreintes. |

Le [fichier de routage du Registre](/docs/toolchain/manifests/registries-toml/) contient la configuration de confiance propre à l'utilisateur, pas un manifeste de projet. Gardez les jetons privés et les réglages de confiance locaux hors du contrôle de version du projet.

## Effets de la résolution sur le projet

Une dépendance directe apparaît dans votre [`vix.toml`](/docs/toolchain/manifests/vix-toml/). Un paquet peut déclarer d'autres dépendances transitives dans son propre [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/). Vix résout les nœuds Git et Registre dans un même graphe. Les dépendances partagées utilisent un seul nœud sélectionné si leurs contraintes concordent :

```text
app -> package A -> package C
    -> package B -> package C
```

Supprimer A conserve C tant que B en a besoin. Des contraintes incompatibles ou un cycle interrompent la résolution au lieu de produire une nouvelle sélection partielle. Un nom de paquet identique dans un autre Registre logique représente une autre identité. Les révisions Git sont résolues en commits ; les empreintes du contenu identifient les octets acquis des paquets. Un paquet absent, aucune version admissible, un conflit de contraintes, une erreur réseau et une empreinte incorrecte appellent des réponses différentes. Lisez le détail du diagnostic au lieu de les confondre.

## Reproduire les sélections et travailler hors ligne

Conservez ensemble [`vix.toml`](/docs/toolchain/manifests/vix-toml/) et [`vix.lock`](/docs/toolchain/manifests/vix-lock/) dans le dépôt. Sur une autre machine ou dans la CI, installez le graphe verrouillé avant de construire. Vix compare le contenu des paquets aux empreintes verrouillées ; l'installation en ligne depuis le Registre vérifie aussi les métadonnées authentifiées actuelles du cycle de vie. Le verrou préserve la sélection des dépendances, pas une sortie de compilateur identique entre SDK, compilateurs, ABI ou hôtes.

[`vix install --offline`](/docs/toolchain/commands/install/) ne contacte jamais les sources de paquets :

```console
vix install --offline
```

La commande exige que le contenu exact et vérifié des paquets soit présent dans le magasin local. Les nœuds du Registre exigent également un état de confiance suffisant obtenu auparavant. Un contenu absent provoque un échec hors ligne au lieu d'être téléchargé. Un client hors ligne ne peut pas découvrir une nouvelle révocation distante, mais applique toujours une révocation déjà authentifiée localement. Une version du Registre révoquée ne devient pas utilisable au seul motif que ses octets sont en cache. Consultez la [référence de `vix.lock`](/docs/toolchain/manifests/vix-lock/) et le [guide de la confiance et du cycle de vie du Registre](/docs/toolchain/registry/) pour les détails.

## Résolution des problèmes

| Situation | Action suivante |
| --- | --- |
| Aucun `vix.toml` natif | Exécutez la commande depuis la racine d'un projet natif ou créez d'abord un projet. Consultez [`vix.toml`](/docs/toolchain/manifests/vix-toml/) et le diagnostic d'argument [`A0000`](/docs/diagnostics/A0000/). |
| Verrou absent ou périmé | Lancez [`vix update`](/docs/toolchain/commands/update/), examinez ses sélections, puis [`vix install`](/docs/toolchain/commands/install/). Install ne les sélectionne pas de nouveau à votre place. |
| URL, référence ou contrat de paquet Git invalide | Vérifiez l'URL exacte, l'identifiant complet du commit ou la référence nommée, et le [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/) de la source. |
| Configuration d'un Registre privé ou clé de confiance absente | Vérifiez la route logique et obtenez sa clé de signature indépendamment. Configurez [`registries.toml`](/docs/toolchain/manifests/registries-toml/) ; ne désactivez pas les contrôles de signature. La route officielle Vix 3.0.2 possède déjà une ancre de confiance pour la récupération. |
| Paquet absent ou aucune version admissible dans le Registre | Vérifiez l'éditeur, le paquet, le Registre logique et la contrainte. [`P0000`](/docs/diagnostics/P0000/) est un diagnostic général des paquets ; lisez son message et ses notes. |
| Exigences incompatibles ou cycle de dépendances | Examinez les contraintes directes et transitives. Modifiez une dépendance racine ou choisissez des versions compatibles, puis lancez `vix update`. |
| Exportation indisponible | Vérifiez les noms `[[exports]]` réels du paquet et l'alias `package-uses` de la cible. Une dépendance seule ne lie pas d'exportation. |
| Contenu indisponible hors ligne | Utilisez `vix install` en ligne dans un environnement authentifié pour remplir le magasin de contenu vérifié, ou restaurez un cache de confiance. |
| Empreinte du contenu incorrecte ou version révoquée | Ne contournez pas la vérification. Examinez la source et l'identité verrouillée ; pour une version révoquée, choisissez un remplacement admissible après en avoir examiné la raison. |
| Moteur ou outil de construction indisponible | Vérifiez le moteur sélectionné, le compilateur C++, le SDK correspondant et les exigences CMake/Ninja le cas échéant. Les échecs de construction peuvent utiliser [`B0000`](/docs/diagnostics/B0000/) avec des détails. |

Consultez l'[index des diagnostics](/docs/diagnostics/) pour toutes les références d'erreurs. Un échec du transport ne prouve pas qu'un paquet n'existe pas.

## Références associées

- Commandes : [`vix add`](/docs/toolchain/commands/add/), [`vix install`](/docs/toolchain/commands/install/), [`vix update`](/docs/toolchain/commands/update/), [`vix remove`](/docs/toolchain/commands/remove/), [`vix build`](/docs/toolchain/commands/build/).
- Formats : [`vix.toml`](/docs/toolchain/manifests/vix-toml/), [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/), [`vix.lock`](/docs/toolchain/manifests/vix-lock/), [`registries.toml`](/docs/toolchain/manifests/registries-toml/).
- Comportement : [confiance et cycle de vie du Registre](/docs/toolchain/registry/), [moteurs de construction natifs](/docs/toolchain/build-system/), [diagnostics](/docs/diagnostics/).

## Code source

Le comportement ci-dessus a été vérifié avec la [révision de la CLI Vix 3.0.1](https://github.com/vixcpp/cli/tree/484e4c92819ad6144dfcc9de8dbafb5b0845359a): [analyse des commandes](https://github.com/vixcpp/cli/blob/484e4c92819ad6144dfcc9de8dbafb5b0845359a/src/project/native/PackageCommandRuntime.cpp), [modification des dépendances](https://github.com/vixcpp/cli/blob/484e4c92819ad6144dfcc9de8dbafb5b0845359a/src/project/native/NativeDependencyMutation.cpp), [graphe de construction des paquets](https://github.com/vixcpp/cli/blob/484e4c92819ad6144dfcc9de8dbafb5b0845359a/src/project/native/PackageBuildGraph.cpp), and [installation verrouillée](https://github.com/vixcpp/cli/blob/484e4c92819ad6144dfcc9de8dbafb5b0845359a/src/project/native/NativePackageInstallCommand.cpp). Les exemples de commandes illustrent la syntaxe ; ils ne constituent pas des captures d’exécution sur un Registre actif.
