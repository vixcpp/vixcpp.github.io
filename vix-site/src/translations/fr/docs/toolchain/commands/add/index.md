# `vix add`

`vix add` déclare une dépendance directe dans le `vix.toml` d'un projet natif, résout le graphe des dépendances et écrit dans `vix.lock` les versions du Registre ou les commits Git sélectionnés. La commande lit les métadonnées pendant la résolution ; elle n'installe **pas** le contenu des paquets. [`vix install`](/docs/toolchain/commands/install/) matérialise le contenu verrouillé, et [`vix build`](/docs/toolchain/commands/build/) peut acquérir le contenu manquant pendant la construction des cibles.

```text
vix add <publisher>/<package> [--registry <id>] [--version exact=<version>|compatible=<version>]
vix add <git-url> [--branch <name>|--tag <name>|--commit <object-id>]
```

La commande exige un `vix.toml` natif dans le répertoire courant. La source CLI examinée correspond à `076a8be52e91219d7ed5425770acf73f28750440` dans le dépôt Vix `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`. Le CLI installé utilisé pour la revue annonçait `vix 3.0.0-dev.127227c`, une autre révision de développement.

## Aide de la commande

`vix help add` et `vix add --help` ont renvoyé le même texte :

```console
$ vix add --help
Usage:
  vix add <publisher>/<package> [options]
  vix add <git-url> [revision]

Add a package requirement to the current project.

Options:
  --registry <id>          Select a logical Registry
  --version <constraint>   Select exact= or compatible= version
  --branch <name>          Select a Git branch
  --tag <name>             Select a Git tag
  --commit <object-id>     Select a full Git commit ID
```

La section des [options publiques](#public-options) décrit les valeurs et restrictions acceptées. L'analyseur exige que la valeur de chaque option figure dans l'argument suivant. Aucun alias court n'est exposé. Bien que l'aide affiche `[revision]`, l'analyseur public n'accepte que les sélecteurs de révision Git nommés.

## Cycle de vie des dépendances

| Commande | Responsabilité |
| --- | --- |
| `vix add` | Ajouter une dépendance racine et résoudre `vix.toml` avec `vix.lock`. |
| [`vix install`](/docs/toolchain/commands/install/) | Acquérir et matérialiser le graphe verrouillé exact sans choisir de nouvelles versions. |
| [`vix update`](/docs/toolchain/commands/update/) | Résoudre de nouveau les dépendances déclarées. |
| [`vix remove`](/docs/toolchain/commands/remove/) | Supprimer une racine et élaguer les nœuds verrouillés devenus inaccessibles. |
| [`vix build`](/docs/toolchain/commands/build/) | Acquérir le contenu verrouillé manquant et construire les cibles des paquets et du projet. |

Le manifeste exprime les exigences ; le fichier de verrouillage enregistre le graphe sélectionné. Examinez et conservez les deux. Le verrou n'épingle ni le compilateur, ni le SDK, ni la plateforme, ni les bibliothèques système.

## Ajouter un paquet du Registre

Une dépendance du Registre désigne un éditeur et un paquet dans un Registre logique. Créez d'abord un projet natif avec `vix.toml`. Vix 3.0.2 possède une route intégrée authentifiée vers le [Registre officiel Vix](https://registry.vixcpp.com/) ; les Registres privés et les configurations qui la remplacent explicitement utilisent le [routage et la confiance du Registre](/docs/toolchain/manifests/registries-toml/). Examinez les versions et exportations publiées du paquet avant de choisir une API à inclure dans votre programme.

```text
vix add <publisher>/<package>
vix add <publisher>/<package> --version exact=<published-version>
vix install
vix build
```

La première forme sélectionne la publication stable admissible la plus récente et enregistre un minimum compatible. La seconde demande une version publiée exacte. Toutes deux résolvent le graphe et mettent à jour `vix.toml` et `vix.lock` ; aucune ne compile de cible ni ne garantit que l'API publique du paquet convient au projet. `vix install` acquiert le contenu verrouillé, puis `vix build` construit la cible avec l'exportation déclarée du paquet.

Pour un projet doté d'un seul exécutable et un paquet doté d'une seule exportation, la commande peut associer automatiquement l'exportation. Avec plusieurs cibles ou exportations, déclarez explicitement [`[[targets.package-uses]]`](/docs/toolchain/manifests/vix-toml/#field-targets-package-uses). Une dépendance racine seule n'associe pas toutes les exportations à toutes les cibles. Examinez les différences du manifeste et du verrou après l'ajout.

Vérifiez les publications et exportations actuelles d'un paquet dans le Registre officiel avant de les utiliser. Une réponse de page web ne suffit pas à authentifier les métadonnées de publication du CLI ni à établir qu'une version sélectionnée reste admissible.

## Identité et sources prises en charge

Une identité du Registre est le triplet *(Registre logique, éditeur, paquet)*. Le nom positionnel est `publisher/package` ; `--registry` choisit le Registre logique, `vix` par défaut. Les noms utilisent des lettres ASCII minuscules et des chiffres, avec des traits d'union internes isolés. Les identifiants du Registre peuvent contenir des segments valides séparés par des points. La casse compte : `Acme/Wrapper` est refusé plutôt que normalisé. Un même texte éditeur/paquet dans deux Registres logiques désigne des identités distinctes.

Pour Git, l'URL du dépôt identifie la source. Le CLI déduit du dernier composant du chemin du dépôt un alias de projet commençant par `git-` ; ce n'est ni un éditeur du Registre ni une identité canonique du paquet. Le dépôt nécessite son propre `vix.package.toml`. La commande publique accepte des URL Git prises en charge, dont les URL locales `file:///`, mais pas un simple chemin de répertoire, une archive arbitraire ou une URL directe du Registre. L'analyseur refuse les URL HTTP(S) contenant des identifiants d'authentification. Un Registre configuré peut utiliser HTTPS ou un emplacement local de métadonnées `file:` ; l'identifiant logique choisit cette configuration.

| Source | Forme publique | Sélection |
| --- | --- | --- |
| Registre par défaut | `vix add publisher/package` | La publication stable admissible la plus récente établit une exigence compatible initiale. |
| Registre configuré | `vix add publisher/package --registry <id>` | Même sélection dans le Registre configuré. |
| Branche Git par défaut | `vix add <git-url>` | Découvre la branche par défaut et résout son commit complet. |
| Branche, étiquette ou commit Git | `vix add <git-url> --tag v1` | Résout exactement la forme de référence sélectionnée. |

Il n'existe aucune option publique `--alias` ni argument de paquet local non Git. Registre et Git peuvent coexister comme racines et dépendances transitives d'un même graphe.

### Source Git

Une dépendance Git conserve l'adresse du dépôt et un sélecteur `branch`, `tag` ou `commit` complet dans `vix.toml`. Le résolveur enregistre le commit sélectionné et l'empreinte du contenu dans `vix.lock`. Une branche ou une étiquette peut changer ultérieurement ; un sélecteur de commit complet reste fixe. Le dépôt doit contenir un `vix.package.toml` pris en charge qui décrit ses exportations. Utilisez une URL Git comme `https://github.com/publisher/library.git`, pas un simple chemin de répertoire. `vix add` n'accepte ni archive brute ni identifiants intégrés à l'URL.

L'alias déduit commence par `git-` et provient du chemin du dépôt. Il identifie la racine dans ce projet ; il ne constitue pas l'identité canonique de publication du paquet. S'il entre en conflit avec une autre dépendance existante, choisissez une autre identité de source ou modifiez délibérément le manifeste, puis lancez `vix update`.

## Sélection des versions et résolution des dépendances

`--version exact=X.Y.Z` demande une publication précise du Registre. Une préversion exacte, telle que `exact=2.0.0-beta`, est acceptée si la publication existe. `--version compatible=X.Y.Z` admet les publications stables à partir du minimum et dans les limites suivantes :

| Minimum | Famille admissible |
| --- | --- |
| `1.2.3` | Même version majeure, au moins `1.2.3`. |
| `0.2.3` | Même `0.2`, au moins `0.2.3`. |
| `0.0.3` | Seulement `0.0.3`. |

Les exigences compatibles excluent les préversions et demandent un minimum stable. Sans version explicite, `vix add` interroge les métadonnées authentifiées, choisit la publication stable admissible la plus récente qui n'est ni retirée de la sélection ni révoquée, puis écrit une exigence compatible commençant à cette version. Une publication dépréciée reste admissible avec son avertissement. Une publication retirée peut être admissible à une demande exacte selon la politique du cycle de vie ; les publications révoquées sont refusées. Ce sont des règles du Registre, pas des règles des références Git.

Le résolveur rassemble les racines et les dépendances transitives déclarées par les paquets, essaie les publications admissibles du Registre par ordre décroissant de version et revient sur ses choix en cas de conflit. Il sélectionne une version par identité de Registre logique et un commit par dépôt Git normalisé dans le graphe. Il n'installe pas côte à côte plusieurs versions d'une même identité. Les exigences partagées désignent un seul nœud ; les exigences incompatibles ou un cycle font échouer la résolution.

Pour une dépendance transitive partagée, les deux paquets parents désignent le même nœud résolu si leurs exigences sont compatibles. Supprimer l'un des parents ne signifie pas que le nœud partagé n'est plus nécessaire. En cas de conflit ou de cycle, la résolution échoue avant la publication du nouveau manifeste et du nouveau verrou.

## Manifeste et fichier de verrouillage

L'ajout depuis le Registre crée une entrée `[[packages]]` comportant `alias`, `source = 'registry'`, les champs d'identité du Registre et `[packages.requirement]`. L'ajout depuis Git utilise `source = 'git'`, `repository` et `[packages.revision]` avec `branch`, `tag` ou `commit`. Le même schéma peut être écrit manuellement dans [`vix.toml`](/docs/toolchain/manifests/vix-toml/), sous réserve de validation. Les déclarations existantes sont sérialisées avec la nouvelle ; les espaces et la forme des guillemets peuvent changer. Une dépendance racine et l'utilisation d'une exportation par une cible sont des déclarations distinctes.

[`vix.lock`](/docs/toolchain/manifests/vix-lock/) enregistre les racines, les versions du Registre ou commits Git sélectionnés, les empreintes exactes du contenu et les arêtes du graphe. C'est une preuve générée, pas un autre manifeste à modifier manuellement. Ajouter une dépendance peut changer les nœuds sélectionnés auparavant lorsque le graphe est résolu de nouveau. Examinez les différences du verrou. Répéter un ajout identique se termine immédiatement et ne prouve pas que l'ancien verrou est à jour.

Le graphe sélectionné et le contenu vérifié permettent de reproduire la sélection des paquets. Ils ne promettent pas des constructions identiques octet pour octet entre chaînes d'outils. [`vix install --offline`](/docs/toolchain/commands/install/) exige le contenu exact et suffisamment de métadonnées de confiance déjà conservées localement.

## Acquisition, stockage et intégration à la construction

`vix add` peut remplir l'état des métadonnées de confiance et l'état des modifications du projet. Il ne garantit pas l'installation des en-têtes ou bibliothèques. `vix install` télécharge ou réutilise le contenu verrouillé exact, vérifie les empreintes et le contrat du paquet, puis le matérialise. Le planificateur natif lit les exportations des paquets et les relations entre cibles ; les cibles natives statiques ou partagées peuvent être compilées et liées, tandis que les cibles d'interface fournissent des exigences d'inclusion sans artefact de bibliothèque. Le contrat du paquet et son utilisation par les cibles déterminent les exportations participant à une construction.

Sur l'hôte testé, les paquets matérialisés figuraient sous `.vix/packages/packages/sha256/<digest>/` et les objets canoniques en cache sous `$XDG_CACHE_HOME/vix/package-content/objects/sha256/<digest>`. Les sorties de construction figuraient sous `.vix/build/<context>/backend/`. Ce sont des chemins d'implémentation observés, pas des chemins publics permanents. Une acquisition répétée peut réutiliser le contenu vérifié. Un contenu absent ou corrompu dans le cache peut nécessiter un nouveau téléchargement ou échouer hors ligne. Les opérations concurrentes coordonnent l'accès au projet et au magasin de contenu ; aucune garantie universelle de téléchargement unique entre tous les projets n'est établie.

Le `vix.package.toml` d'un paquet déclare son type d'intégration et ses exportations. Son `vix.toml` natif définit comment construire ses cibles exportées. Les cibles des paquets peuvent porter leurs propres dépendances. Sur la voie du moteur Linux x86-64 de Vix 3.0.1 publié, les exportations de paquets Vix natifs n'exigent ni CMake ni Ninja. Les autres hôtes publiés utilisent par défaut le moteur de compatibilité CMake généré ; une exportation `cmake-config` explicitement utilisée exige également cette voie. Le [guide du système de construction](/docs/toolchain/build-system/) décrit ces limites. Les exigences de compilation, la compatibilité de plateforme et les bibliothèques nécessaires à l'exécution dépendent du paquet ; `vix add` seul ne démontre pas qu'il se construit sur toutes les plateformes cibles.

## Intégrité et confiance

La résolution depuis le Registre exige une autorité authentifiée et une ancre de confiance Ed25519. Vix 3.0.2 intègre l'ancre publique de récupération du Registre officiel ; un Registre privé configuré explicitement nécessite sa propre clé vérifiée. Le client vérifie les métadonnées signées avant d'accepter les informations de publication. L'acquisition ultérieure vérifie l'empreinte exacte du contenu inscrite dans le verrou. Les références Git sont résolues en commits complets ; l'acquisition compare le contenu du paquet Git à l'empreinte verrouillée. Une branche ou une étiquette peut changer avant une résolution ultérieure.

L'intégrité identifie le contenu sélectionné par une source de confiance. Elle n'établit ni l'intention de l'éditeur, ni la sûreté du code, ni la pertinence de la licence, ni l'innocuité de la logique de construction. Les paquets sont construits par la chaîne d'outils locale sans isolation propre au paquet. Examinez les dépendances et les autorités de confiance. N'inscrivez pas d'identifiants d'authentification dans les URL des dépôts et ne placez pas de jetons privés du Registre dans le contrôle de version. Un client hors ligne ne peut pas découvrir une révocation jamais reçue, mais ne peut pas ignorer une révocation déjà présente dans l'état local de confiance.

## Effets des échecs et diagnostics

`vix add` refuse les identités mal formées, les types de sources non pris en charge, les valeurs manquantes, les sélecteurs incompatibles et les syntaxes de version non prises en charge avant de modifier le projet. Une version exacte absente des métadonnées authentifiées produit [`error[P0000]`](/docs/diagnostics/P0000/) avec le message « requested package version not found », la version demandée et les versions disponibles si elles sont connues. Une version **révoquée** produit plutôt un message de révocation, éventuellement accompagné de sa raison fournie par le Registre. La révocation est un état définitif du cycle de vie ; réessayer la même version exacte ne la rendra pas admissible. Choisissez une autre version publiée après avoir examiné la raison de la révocation.

Sans `--version`, le CLI choisit une publication stable admissible. La source actuelle distingue un paquet inconnu (`package not found`), un paquet ne contenant que des préversions et un paquet dont toutes les publications stables sont exclues par la politique du cycle de vie. Fournir une version exacte ne répare pas un paquet réellement inconnu. Vérifiez l'orthographe, l'éditeur, le Registre logique, le routage de confiance et la page publiée du paquet. Pour une préversion, demandez explicitement sa version exacte ; `compatible` exige un minimum stable.

L'alias du paquet est un nom local au projet, employé par `[[targets.package-uses]]`. Les ajouts depuis le Registre le déduisent du nom du paquet ; les ajouts depuis Git le déduisent du chemin du dépôt. Répéter l'ajout de la **même** dépendance indique qu'elle a déjà été ajoutée et ne rafraîchit pas nécessairement un verrou périmé. Ajouter une dépendance différente sous le même alias produit un conflit et laisse la déclaration existante en place. Pour modifier une exigence, éditez délibérément `[[packages]]` et lancez [`vix update`](/docs/toolchain/commands/update/) ; ou supprimez l'ancienne racine avec [`vix remove`](/docs/toolchain/commands/remove/) avant d'en ajouter une autre. Examinez ensuite le verrou et les utilisations par les cibles.

Les métadonnées authentifiées du Registre exigent une ancre de confiance Ed25519 vérifiée. Vix 3.0.2 comprend l'ancre de récupération du Registre officiel ; Vix 3.0.1 nécessitait une configuration manuelle. Pour un Registre privé, obtenez sa clé par un canal d'opérateur authentifié et configurez [`registries.toml`](/docs/toolchain/manifests/registries-toml/). Une clé personnalisée absente ou invalide peut produire [`error[P0000]`](/docs/diagnostics/P0000/) avant la recherche du paquet ; cela n'établit pas si le paquet existe. La vérification des certificats HTTPS est un contrôle de transport distinct. Sous Linux, Vix 3.0.2 trouve un ensemble CA système utilisable sauf si `SSL_CERT_FILE` ou `SSL_CERT_DIR` est défini. Si la vérification TLS échoue, corrigez le nom d'hôte, la chaîne ou la configuration des autorités de confiance. Ne désactivez aucune des deux couches de vérification.

La résolution depuis le Registre peut conserver des informations authentifiées du cycle de vie. Une version révoquée est refusée après authentification de cet état, même si son contenu était déjà en cache ou verrouillé. Hors ligne, le client ne peut apprendre une nouvelle révocation en étant déconnecté, mais n'efface pas une révocation déjà conservée localement. Consultez le [cycle de vie du Registre](/docs/toolchain/registry/) et [`vix install`](/docs/toolchain/commands/install/) pour les contrôles du contenu verrouillé.

Les erreurs de résolution et de validation laissent normalement `vix.toml` et `vix.lock` inchangés. Vix prend un instantané des deux, résout, les revérifie et utilise un journal des modifications. Les effets réseau, les interruptions, les erreurs du système de fichiers et les processus qui ignorent le verrou du projet empêchent de promettre un retour en arrière général de tous les effets externes partiels. Examinez l'état du projet après un échec inhabituel avant de réessayer. `P0000` est une classification générale des paquets, pas un synonyme de « paquet introuvable » ; les erreurs de syntaxe de commande utilisent [`error[A0000]`](/docs/diagnostics/A0000/).

## Options publiques

| Option | Source | Effet |
| --- | --- | --- |
| [`--registry <id>`](#registry) | Registre uniquement | Sélectionner un Registre logique configuré ; `vix` par défaut. |
| [`--version <constraint>`](#version) | Registre uniquement | Définir une exigence de version exacte ou compatible. |
| [`--branch <name>`](#branch) | Git uniquement | Sélectionner une branche. |
| [`--tag <name>`](#tag) | Git uniquement | Sélectionner une étiquette. |
| [`--commit <object-id>`](#commit) | Git uniquement | Exiger un identifiant complet de commit. |

### Registre

`--registry <id>` suit `publisher/package`. L'option sélectionne un Registre logique doté d'un emplacement et d'une autorité de confiance configurés. La valeur par défaut est `vix`. Elle ne prend pas une URL et ne peut pas accompagner une URL Git. Un Registre inconnu ou non fiable provoque un échec lors de l'acquisition des métadonnées.

### Version

`--version exact=X.Y.Z` ou `--version compatible=X.Y.Z` suit un paquet du Registre. Exact accepte une préversion valide ; compatible exige un minimum stable. L'option ne s'applique pas à Git. Une version syntaxiquement valide mais indisponible fait échouer la résolution. Répéter l'option ou omettre sa valeur constitue une erreur d'argument.

### Branche

`--branch <name>` suit une URL Git. La branche est résolue en commit complet dans le verrou. Sans sélecteur Git, la commande découvre la branche par défaut du dépôt. Une mise à jour ultérieure peut choisir un nouveau commit. Cette option exclut `--tag` et `--commit`.

### Étiquette

`--tag <name>` suit une URL Git. L'étiquette est résolue en commit complet. Son nom reste modifiable si le propriétaire du dépôt la déplace. Cette option exclut `--branch` et `--commit`.

### Commit

`--commit <object-id>` suit une URL Git. L'analyseur exige un identifiant complet d'objet hexadécimal minuscule de 40 ou 64 caractères ; une empreinte abrégée est refusée. Le commit doit pouvoir être obtenu par le transport Git et contenir un paquet valide. Cette option exclut les autres sélecteurs de révision.

`--help` est traité par le mécanisme global d'aide du CLI ; `vix add --help` affiche l'aide sans modifier le projet. L'analyseur de add n'expose aucune option `--offline`, `--quiet` ou `--alias`, ni argument de chemin local.

## Code source

- [AddCommand.cpp: point d’entrée et répartition de la commande](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/AddCommand.cpp)
- [PackageCommandRuntime.cpp: analyse publique, configuration du Registre et déduction des exigences](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/PackageCommandRuntime.cpp)
- [NativeDependencyMutation.cpp: résolution du graphe et publication du manifeste et du verrou](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeDependencyMutation.cpp)
- [Resolver.cpp: sélection des versions et révisions Git](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/Resolver.cpp)
- [Lockfile.cpp: construction et validation du fichier de verrouillage résolu](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/Lockfile.cpp)
- [RegistryMetadataSource.cpp: vérification des métadonnées signées du Registre](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/RegistryMetadataSource.cpp)
- [GitPackageMetadataSource.cpp: révision Git et métadonnées du paquet](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/GitPackageMetadataSource.cpp)
- [PackageContentAcquisition.cpp: acquisition du contenu verrouillé et vérification des empreintes](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/PackageContentAcquisition.cpp)
- [ProjectMutation.cpp: journal de l’état du projet, publication et récupération](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/util/ProjectMutation.cpp)

## Documentation associée

- [`vix remove`](/docs/toolchain/commands/remove/)
- [`vix install`](/docs/toolchain/commands/install/)
- [`vix update`](/docs/toolchain/commands/update/)
- [`vix publish`](/docs/toolchain/commands/publish/)
- [`vix build`](/docs/toolchain/commands/build/)
- [Dépendances](/docs/toolchain/dependencies/)
- [Registre](/docs/toolchain/registry/)
- [`vix.toml`](/docs/toolchain/manifests/vix-toml/)
- [`vix.lock`](/docs/toolchain/manifests/vix-lock/)
- [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/)
- [Diagnostics](/docs/diagnostics/)
