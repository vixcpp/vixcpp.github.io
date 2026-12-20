# `vix update`

`vix update` résout à nouveau le graphe **complet** des paquets déclarés dans le `vix.toml` d'un projet natif et publie un nouveau `vix.lock`. La commande ne modifie pas les déclarations de dépendances, n'acquiert pas le contenu des paquets et ne construit aucune cible. Examinez le verrou obtenu, exécutez [`vix install`](/docs/toolchain/commands/install/) pour matérialiser les sélections, puis construisez et testez le projet. Cette commande met à jour les dépendances du projet, pas l'exécutable Vix ; la mise à niveau de la chaîne d'outils relève de [`vix upgrade`](/docs/toolchain/commands/upgrade/).

Cette page examine Vix `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6` et le CLI `076a8be52e91219d7ed5425770acf73f28750440`. Les tests locaux sous Linux ont utilisé l'installation distincte `vix 3.0.0-dev.127227c`.

## Syntaxe publique

```console
$ vix update --help
Usage:
  vix update

Refresh the complete dependency graph declared by the current project.
```

L'analyseur public n'accepte aucune option propre à update ni aucun sélecteur de paquet. Exécutez la commande depuis le répertoire du projet natif. Un argument tel qu'un nom de paquet est refusé ; `--help` est traité par le CLI public avant l'analyse des arguments. `vix update` n'est pas [`vix install`](/docs/toolchain/commands/install/) : install exige un verrou à jour et restaure le graphe qu'il sélectionne, tandis qu'update effectue une nouvelle sélection à partir des métadonnées disponibles.

## Mettre à jour depuis le Registre

Dans `vix.toml`, une dépendance du Registre peut utiliser un sélecteur de version exacte ou compatible. `vix update` interroge les métadonnées authentifiées, résout de nouveau toutes les dépendances directes et transitives et écrit la sélection obtenue dans `vix.lock`. La commande ne modifie **pas** l'exigence du `vix.toml`, n'acquiert pas le contenu sélectionné et ne construit aucune cible. Après avoir examiné une modification du verrou, la séquence habituelle est :

```console
$ vix update
$ vix install
$ vix build
$ vix test
```

Par exemple, une exigence de version exacte conserve cette version si elle reste admissible ; une exigence compatible peut sélectionner une publication admissible plus récente dans la famille autorisée. Une dépendance transitive partagée est représentée par un seul nœud sélectionné si les exigences de tous ses consommateurs concordent. Le verrou mis à jour enregistre la nouvelle version, son empreinte et les arêtes du graphe. Examinez cette différence avant d'installer et de tester. Si aucun candidat ne satisfait tous les chemins, la mise à jour échoue au lieu de choisir silencieusement des versions incompatibles.

## Exigences de version et résolution du graphe

Le résolveur obtient les métadonnées authentifiées des candidats pour chaque dépendance racine déclarée du Registre et ses dépendances transitives. Il valide ces métadonnées, trie les versions par ordre décroissant, puis cherche un graphe qui satisfait toutes les contraintes. Une exigence compatible `1.0.0` admet les versions stables `1.x.y` à partir de `1.0.0` et exclut `2.x.y` ainsi que les préversions. Une exigence compatible `0.2.0` reste dans `0.2.x` ; `0.0.3` en mode compatible reste limité à `0.0.3`. Une exigence exacte conserve la version déclarée tant que cette publication est admissible. Une exigence exacte peut désigner explicitement une préversion ; la sélection compatible exclut les préversions.

Le résolveur prend en compte les contraintes de **tous** les chemins menant à un paquet. Une dépendance transitive partagée est représentée par un seul nœud sélectionné, vers lequel pointent ses consommateurs. Si leurs exigences ne peuvent être satisfaites par une même sélection, la résolution échoue. La commande actualise tout le graphe, pas seulement les paquets directs modifiés. L'ajout ou la suppression d'arêtes transitives peut ajouter ou retirer des nœuds du nouveau verrou. Une mise à jour réussie peut révéler une incompatibilité de code source lors de la construction suivante ; le résolveur vérifie les contrats des paquets et les dépendances, pas la compatibilité des API au niveau de l'application.

Un verrou à jour ne fige pas update : le résolveur consulte de nouveau les métadonnées actuelles. Si la sélection ne change pas, le verrou peut rester identique octet pour octet, sans que cela implique l'absence d'acquisition de métadonnées ou de calcul. Si le verrou manque, update peut le régénérer à partir de déclarations valides. Si une version déclarée a été révoquée, le résolveur ne peut la retenir comme candidate admissible ; choisissez une version de remplacement autorisée ou révisez délibérément l'exigence. Une version exacte révoquée ne peut être réparée par install ou par la réutilisation du cache.

## Révisions Git

Pour une dépendance Git, le manifeste contient le dépôt et un sélecteur de branche, d'étiquette ou de commit. Le verrou contient le commit complet sélectionné et l'empreinte du contenu. Une branche mobile peut donc sélectionner un autre commit lors d'une mise à jour. Une étiquette est également résolue en commit et peut être déplacée à la source ; un commit complet explicite reste épinglé. Le résolveur interroge de nouveau la source pour le sélecteur déclaré à chaque mise à jour. Examinez les changements de métadonnées du paquet, de cibles exportées et de dépendances transitives, en plus de la révision Git. Une branche ou une étiquette modifiable ne garantit pas une version immuable.

## Effets sur le verrou et la construction

`vix update` lit `vix.toml`, prend un instantané du manifeste et du verrou en entrée, acquiert les métadonnées de résolution, valide et sérialise un nouveau verrou, vérifie que l'état du projet n'a pas changé pendant la résolution, puis publie le verrou sous le journal des modifications du projet. La commande ne réécrit pas le manifeste. Si aucune dépendance racine ne subsiste, elle supprime un verrou périmé. Modifier une exigence déclarée agit sur la sélection à la prochaine mise à jour ; install signale plutôt un verrou périmé.

La commande n'installe pas le contenu nouvellement sélectionné et ne compile rien. Elle ne supprime ni les objets de contenu existants ni les anciens artefacts compilés. Install acquiert ensuite le nouveau contenu ; le moteur natif évalue alors les entrées des paquets modifiées et reconstruit ce qui est nécessaire. L'invalidation du cache dépend des empreintes des dépendances et de la construction ; un message de mise à jour ne signifie pas que toutes les unités de compilation seront reconstruites. Examinez et testez le logiciel après une mise à jour.

## Erreurs et cohérence

Un manifeste natif absent ou invalide, des arguments inconnus, une source de Registre ou Git indisponible, des exigences incompatibles, des métadonnées invalides et des échecs de publication sur le système de fichiers peuvent arrêter update. Un paquet sans candidat admissible ou une version exacte révoquée produit [`error[P0000]`](/docs/diagnostics/P0000/) avec des notes explicatives. Une syntaxe de commande invalide produit [`error[A0000]`](/docs/diagnostics/A0000/). La commande met à jour tout le graphe ; elle ne possède aucun sélecteur positionnel de paquet.

Les échecs de résolution conservent généralement les octets de l'ancien verrou, mais une modification du manifeste effectuée par l'utilisateur avant l'appel n'est pas annulée. Le service de modification vérifie les instantanés des entrées et utilise un journal, tandis que l'acquisition des métadonnées peut mettre à jour les caches ; aucun retour en arrière général de tout état externe n'est promis. Si l'ancien verrou ne correspond plus au manifeste, [`vix install`](/docs/toolchain/commands/install/) le refuse. Examinez les deux fichiers avant de réessayer.

## Options

| Option | Effet |
|---|---|
| [`--help`](#help) | Afficher l'aide publique de la commande. |

### `--help`

Le CLI public intercepte `--help` et `vix help update` pour afficher l'aide ci-dessus. Il n'existe aucune option propre à update, aucun sélecteur par paquet, aucune option hors ligne ni option de publication. Le comportement global du CLI est décrit dans les [options globales des commandes](/docs/toolchain/commands/global/).

## Cycle de vie des dépendances

| Commande | Dépendances racines du manifeste | Sélection du verrou | Contenu acquis | Artefacts de construction |
|---|---|---|---|---|
| [`vix add`](/docs/toolchain/commands/add/) | En ajoute une | Résout tout le graphe | Aucune installation | Inchangés |
| [`vix remove`](/docs/toolchain/commands/remove/) | En supprime une | Élague le graphe accessible | Conservé | Pas de reconstruction immédiate |
| [`vix install`](/docs/toolchain/commands/install/) | Inchangées | Exige un verrou à jour | Acquiert et matérialise | Aucune compilation |
| `vix update` | Inchangées | Résout à nouveau tout le graphe | Aucune installation | Pas de reconstruction immédiate |
| [`vix build`](/docs/toolchain/commands/build/) | Inchangées | Utilise l'état des dépendances | Utilise les paquets disponibles | Construit les cibles |

Le tableau décrit les voies qui réussissent. Le comportement du réseau et du cache dépend de la source du paquet et des métadonnées disponibles.

## Code source

- [UpdateCommand.cpp: répartition publique de la mise à jour](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/UpdateCommand.cpp)
- [PackageCommandRuntime.cpp: validation des arguments publics et rapports](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/PackageCommandRuntime.cpp)
- [NativeDependencyMutation.cpp: résolution et publication du verrou](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeDependencyMutation.cpp)
- [Resolver.cpp: contraintes du Registre, sélecteurs Git et résolution du graphe](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/Resolver.cpp)
- [ProjectMutation.cpp: modifications journalisées de l’état du projet](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/util/ProjectMutation.cpp)

## Documentation associée

- [`vix add`](/docs/toolchain/commands/add/)
- [`vix remove`](/docs/toolchain/commands/remove/)
- [`vix install`](/docs/toolchain/commands/install/)
- [`vix build`](/docs/toolchain/commands/build/)
- [`vix upgrade`](/docs/toolchain/commands/upgrade/)
- [Dépendances](/docs/toolchain/dependencies/)
- [Registre](/docs/toolchain/registry/)
- [`vix.toml`](/docs/toolchain/manifests/vix-toml/)
- [`vix.lock`](/docs/toolchain/manifests/vix-lock/)
- [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/)
- [Diagnostics](/docs/diagnostics/)
