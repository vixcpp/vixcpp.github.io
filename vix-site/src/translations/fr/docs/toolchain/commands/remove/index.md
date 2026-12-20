# `vix remove`

`vix remove` supprime une dépendance **directe** du `vix.toml` d'un projet natif. La commande détache également les utilisations de cette dépendance par les cibles et élague le graphe `vix.lock` pour ne conserver que les nœuds encore accessibles depuis d'autres racines. Elle ne supprime ni le contenu acquis des paquets, ni un cache partagé, ni les fichiers sources C++.

```text
vix remove <publisher>/<package> [--registry <id>]
vix remove <git-url>
```

Cette page décrit le dépôt Vix à la révision `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`, la source du CLI à `076a8be52e91219d7ed5425770acf73f28750440` et l'exécution locale sur Linux x86-64 avec `vix 3.0.0-dev.127227c` installé. Cet exécutable correspond à une révision de développement différente du dépôt examiné.

## Aide et identité

L'installation locale a renvoyé la même aide publique pour `vix help remove` et `vix remove --help` :

```console
$ vix remove --help
Usage:
  vix remove <publisher>/<package> [--registry <id>]
  vix remove <git-url>

Remove a root package requirement from the current project.
```

Pour une dépendance racine du Registre, l'identité associe le Registre logique à `publisher/package`. Sans `--registry`, le Registre logique par défaut est `vix`. Pour une dépendance racine Git, transmettez l'URL du dépôt employée dans sa déclaration ; cette forme n'accepte pas `--registry`. La commande compare l'**identité de la source**, pas un alias du projet ou une cible exportée. Un paquet transitif qui n'est pas une racine ne peut pas être sélectionné directement. Il n'existe aucune forme publique pour un répertoire local, une archive, une version ou une suppression groupée.

## Supprimer une racine d'un graphe partagé

Supposons qu'une application dépende directement des bibliothèques A et B, qui dépendent toutes deux de C :

```text
application
├── A
│   └── C
└── B
    └── C
```

Supprimer A retire uniquement sa déclaration directe `[[packages]]` et ses utilisations par les cibles. Le verrou a encore besoin de B et C. Supprimer ensuite B ne laisse plus de dépendance directe et supprime le verrou. C est une dépendance transitive : `vix remove` ne peut pas la sélectionner directement tant que B en dépend. La commande ne nettoie pas les objets du cache global et ne réécrit pas le code source qui inclut les en-têtes de A. Ce code peut échouer lors de la prochaine construction jusqu'à sa modification.

Utilisez l'identité exacte du Registre, y compris `--registry <id>` pour un Registre logique autre que celui par défaut, ou l'URL Git initialement déclarée comme racine. Examinez les différences du manifeste et du verrou après la suppression. Pour changer l'exigence de version du *même* paquet, modifiez le manifeste et lancez [`vix update`](/docs/toolchain/commands/update/) ; répéter `vix add` avec un alias incompatible ne la remplace pas.

## Élagage du verrou

Si d'autres racines subsistent, la suppression exige un `vix.lock` **à jour et valide**. La commande supprime la racine sélectionnée d'une copie du verrou, suit chaque arête de dépendance encore accessible depuis les autres racines, supprime les enregistrements des nœuds inaccessibles, met à jour l'empreinte des dépendances racines et valide le graphe obtenu. Elle ne relance pas la sélection des versions et ne remplace aucune version verrouillée du Registre, aucun commit Git ni aucune empreinte de contenu non affectés. Dans le graphe précédent, C reste puisque B peut encore l'atteindre. Une dépendance transitive ne peut pas être supprimée directement tant qu'un autre paquet en dépend ; modifiez les exigences de celui-ci ou supprimez plutôt sa racine.

Si la racine sélectionnée est la dernière, la commande retire sa déclaration et ses utilisations par les cibles du manifeste, puis supprime le fichier de verrouillage. Le CLI installé a terminé cette opération même si le verrou manquait déjà. Il serait donc incorrect de supposer qu'un verrou absent bloque toute suppression : il bloque la voie d'**élagage avec des racines restantes**. Aucune de ces voies ne supprime le contenu des paquets en cache ou matérialisé. Une construction ou une installation ultérieure détermine le contenu nécessaire au graphe actuel.

Le manifeste du projet est sérialisé après une suppression réussie ; les espaces ou la forme des guillemets peuvent changer. Les déclarations sans rapport restent présentes sur le plan sémantique, mais la préservation du manifeste octet pour octet n'est pas garantie. Vix coordonne ses propres processus d'écriture du projet par un verrou et publie les changements du manifeste et du verrou à travers une transaction journalisée, avec des voies de retour en arrière et de récupération. Des erreurs du système de fichiers, une interruption ou des processus qui ignorent ce verrou nécessitent néanmoins l'examen des deux fichiers ; la commande n'est pas une transaction universelle sur le système de fichiers.

## Cas d'échec

Une identité absente ou seulement transitive n'est pas une racine directe ; la commande produit [`error[P0000]`](/docs/diagnostics/P0000/) avec « the requested package identity is not a root requirement ». Les identifiants de Registre invalides ou en majuscules, les valeurs d'option absentes et les options non prises en charge sont des erreurs d'argument signalées par [`error[A0000]`](/docs/diagnostics/A0000/). `vix remove` n'a ni option `--offline` ni suppression groupée.

Si d'autres racines subsistent, l'élagage du graphe exige un verrou à jour, sans modifier leurs sélections. Un verrou absent ou invalide arrête la suppression ; restaurez-le ou régénérez-le avant de réessayer. La suppression de la dernière racine peut effacer le verrou même s'il manque déjà. Les échecs d'analyse ou de validation ne publient pas le manifeste et le verrou proposés. Des erreurs du système de fichiers ou une interruption nécessitent toutefois d'examiner l'état du projet ; le journal et la récupération ne garantissent pas l'annulation de tous les effets externes.

## Options publiques

| Option | S'applique à | Signification |
| --- | --- | --- |
| [`--registry <id>`](#registry) | Identité du Registre | Choisir un Registre logique configuré ; `vix` par défaut. |
| [`--help`](#help) | Aide de la commande | Afficher la syntaxe publique sans modifier le projet. |

### Registre

Utilisez `--registry <id>` après `publisher/package`. Sa valeur doit être un identifiant de Registre logique valide, pas une URL. L'identité doit être déclarée comme racine dans ce Registre. L'option n'a pas d'alias court et ne peut pas accompagner une URL Git. Une valeur absente ou une seconde option non prise en charge constitue une erreur d'argument.

### Aide

`vix remove --help` affiche l'aide ci-dessus. Elle est traitée par le mécanisme d'aide des commandes du CLI, pas par l'analyseur de remove. Cette commande ne possède aucune option publique `--offline`, `--version`, `--all` ou de nettoyage du cache.

## Opérations connexes

| Opération | Manifeste | Fichier de verrouillage | Contenu des paquets |
| --- | --- | --- | --- |
| [`vix add`](/docs/toolchain/commands/add/) | Ajoute une dépendance directe et peut associer une cible exportée. | Résout un graphe. | N'installe pas le contenu. |
| `vix remove` | Supprime une dépendance directe et ses utilisations par les cibles. | Élague les nœuds inaccessibles ou supprime un verrou vide. | Ne supprime pas le contenu en cache ou matérialisé. |
| [`vix install`](/docs/toolchain/commands/install/) | Conserve les déclarations. | Exige un verrou à jour si des dépendances existent. | Vérifie et matérialise le graphe exact. |
| [`vix update`](/docs/toolchain/commands/update/) | Conserve les déclarations. | Résout de nouveau toutes les racines. | N'installe pas lui-même le nouveau contenu. |
| [`vix build`](/docs/toolchain/commands/build/) | Utilise les cibles déclarées. | Utilise ou crée les sélections requises selon sa voie de construction. | Construit les artefacts requis ; peut acquérir le contenu manquant. |

Le tableau décrit le flux natif des dépendances. La disponibilité des sources, l'état de confiance, les erreurs du système de fichiers et les moteurs de compatibilité peuvent encore influencer chaque commande. Supprimer une déclaration n'invalide ni ne supprime en soi les artefacts déjà compilés ; une construction ultérieure évalue les entrées modifiées du manifeste et du verrou.

## Code source

- [RemoveCommand.cpp: point d’entrée et aide publics de la commande](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/RemoveCommand.cpp)
- [PackageCommandRuntime.cpp: analyse de l’identité et répartition](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/PackageCommandRuntime.cpp)
- [NativeDependencyMutation.cpp: suppression des racines et élagage des nœuds accessibles](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeDependencyMutation.cpp)
- [ProjectLockState.cpp: validation du verrou courant](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/ProjectLockState.cpp)
- [ProjectMutation.cpp: publication journalisée de l’état du projet et récupération](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/util/ProjectMutation.cpp)

## Documentation associée

- [`vix add`](/docs/toolchain/commands/add/)
- [`vix install`](/docs/toolchain/commands/install/)
- [`vix update`](/docs/toolchain/commands/update/)
- [`vix build`](/docs/toolchain/commands/build/)
- [Dépendances](/docs/toolchain/dependencies/)
- [Registre](/docs/toolchain/registry/)
- [`vix.toml`](/docs/toolchain/manifests/vix-toml/)
- [`vix.lock`](/docs/toolchain/manifests/vix-lock/)
- [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/)
- [Diagnostics](/docs/diagnostics/)
