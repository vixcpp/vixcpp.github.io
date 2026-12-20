# `vix.lock`

`vix.lock` est la preuve de résolution générée pour le graphe complet des dépendances Git et Registre d'un projet natif. Conservez-le dans le dépôt des applications et des autres projets dont les utilisateurs doivent reproduire les mêmes sélections. Modifiez `vix.toml` pour les exigences ; utilisez `vix update` pour sélectionner un nouveau graphe et `vix install` pour matérialiser le graphe existant. Modifier manuellement un fichier de verrouillage peut rompre la relation entre racines déclarées, arêtes du graphe et contenu vérifié.

La racine du format 1 contient `format`, `root-requirements-digest`, `[[roots]]` et `[[nodes]]`. L'empreinte lie le verrou aux dépendances racines déclarées. Une racine enregistre son alias, sa déclaration normalisée et le nœud sélectionné. Un nœud enregistre un identifiant interne, une source d'acquisition, une version exacte du Registre ou un commit Git, une empreinte du contenu et les arêtes de dépendance imbriquées. Chaque arête nomme son alias de dépendance et son nœud de destination. L'analyseur refuse les champs inconnus et les formes propres aux sources mal formées.

L'empreinte du contenu est une identité d'intégrité, pas un numéro de version lisible du paquet. Le contenu du Registre doit également satisfaire les métadonnées signées et authentifiées ainsi que l'état du cycle de vie. Un objet en cache ne prévaut pas sur une révocation authentifiée auparavant. `vix install --offline` peut vérifier l'état déjà connu, mais ne peut pas apprendre de nouvelles révocations lorsque la connexion est coupée. Une construction hors ligne peut ainsi être reproductible sans prétendre avoir été contrôlée récemment auprès du Registre actif.

Supprimer une racine élague les nœuds inaccessibles tout en conservant les identités verrouillées valides des autres racines. Une mise à jour peut modifier délibérément les versions ou les commits. Avant d'accepter une mise à jour, examinez les différences du verrou concernant la source, la version, le commit, l'empreinte du contenu et les arêtes de dépendance.

## Forme des enregistrements du format 1

| Enregistrement | Champs obligatoires | Rôle |
| --- | --- | --- |
| Racine | `format`, `root-requirements-digest`, `roots`, `nodes` | Lie le graphe aux dépendances racines actuellement déclarées. |
| `[[roots]]` | `alias`, `declared`, `node` | Relie un alias déclaré au nœud sélectionné. |
| `[[nodes]]` du Registre | `id`, `source`, `registry`, `publisher`, `name`, `version`, `digest` | Identité et contenu exacts du Registre ; `dependencies` peut enregistrer les arêtes sortantes. |
| `[[nodes]]` de Git | `id`, `source`, `repository`, `commit`, `digest` | Identité et contenu exacts de Git ; `dependencies` peut enregistrer les arêtes sortantes. |
| `[[nodes.dependencies]]` d'un nœud | `alias`, `node` | Alias de dépendance local au paquet et nœud de destination ; absent s'il n'existe aucune arête. |

Les identifiants et les empreintes sont générés par la machine. Une entrée du verrou ne suffit pas à authentifier une version du Registre : le client vérifie aussi les métadonnées de confiance et l'état du cycle de vie conservé. Le CLI est responsable des mises à jour de ce fichier. S'il est mal formé ou ne correspond plus aux déclarations, utilisez les commandes de gestion des paquets pour obtenir un graphe valide au lieu de modifier à la main les identifiants ou les empreintes des nœuds.

## Détails des racines déclarées et du graphe

Chaque entrée `[[roots]]` associe un alias du projet à son exigence `declared` normalisée et à l'identifiant du `node` sélectionné. Une table `declared` du Registre contient `source = "registry"`, `registry`, `publisher`, `name` et exactement un champ parmi `exact` et `compatible`. Une table `declared` de Git contient `source = "git"`, `repository` et exactement un champ parmi `commit`, `tag` et `branch`. Il s'agit de l'exigence qui a été résolue, pas de la preuve qu'une étiquette ou une branche distante continuera de désigner le même commit.

Une entrée `[[nodes]]` du Registre fixe `id`, `source`, `registry`, `publisher`, `name`, `version` et `digest`. Un nœud Git fixe `id`, `source`, `repository`, `commit` et `digest`. Une liste `[[nodes.dependencies]]` non vide contient `alias` et le `node` de destination de chaque arête sortante ; omettez la liste en l'absence d'arêtes. L'analyseur refuse un tableau explicitement vide de tables de dépendances, ambigu avec un encodage mal formé du graphe. Vix valide les références et le contenu du graphe avant utilisation.

À la racine, `root-requirements-digest` lie le graphe généré aux dépendances racines actuellement déclarées dans le manifeste. Il ne rend pas l'état distant futur disponible hors ligne. En ligne, install peut actualiser les métadonnées authentifiées du cycle de vie du Registre tout en conservant les versions et le contenu verrouillés ; hors ligne, install utilise le contenu local vérifié et l'état authentifié reçu auparavant. Une révocation définitive reste effective dans les deux modes. Ces règles expliquent pourquoi deux clients possédant des verrous identiques peuvent avoir une connaissance différente d'une révocation publiée récemment pendant qu'ils sont déconnectés.

## Recherche par chemin de champ

Ces chemins suivent l'imbrication des tables TOML. Pour les entrées de verrou générées, ils décrivent ce que Vix enregistre ; ils ne donnent pas d'instructions pour modifier le fichier à la main.

| Chemin du champ | Valeur | Contrat |
| --- | --- | --- |
| <a id="field-format"></a>[`format`](#field-format) | entier | Version `1` de la grammaire du verrou généré. |
| <a id="field-nodes"></a>[`nodes`](#field-nodes) | tableau de tables | Nœuds du graphe des paquets résolus. |
| <a id="field-nodes-commit"></a>[`nodes.commit`](#field-nodes-commit) | identifiant complet d'objet Git | Commit exact d'un nœud Git. |
| <a id="field-nodes-dependencies"></a>[`nodes.dependencies`](#field-nodes-dependencies) | tableau de tables | Arêtes de dépendance sortantes ; absent si aucune n'existe. |
| <a id="field-nodes-dependencies-alias"></a>[`nodes.dependencies.alias`](#field-nodes-dependencies-alias) | chaîne | Alias de dépendance déclaré par ce paquet. |
| <a id="field-nodes-dependencies-node"></a>[`nodes.dependencies.node`](#field-nodes-dependencies-node) | chaîne | Identifiant du nœud de destination sélectionné. |
| <a id="field-nodes-digest"></a>[`nodes.digest`](#field-nodes-digest) | chaîne d'empreinte | Identité immuable du contenu vérifié de ce nœud. |
| <a id="field-nodes-id"></a>[`nodes.id`](#field-nodes-id) | chaîne | Identité du nœud de graphe générée, utilisée par les racines et les arêtes. |
| <a id="field-nodes-name"></a>[`nodes.name`](#field-nodes-name) | chaîne | Nom du paquet du Registre pour un nœud du Registre. |
| <a id="field-nodes-publisher"></a>[`nodes.publisher`](#field-nodes-publisher) | chaîne | Éditeur du paquet du Registre pour un nœud du Registre. |
| <a id="field-nodes-registry"></a>[`nodes.registry`](#field-nodes-registry) | chaîne | Identité du Registre logique pour un nœud du Registre. |
| <a id="field-nodes-repository"></a>[`nodes.repository`](#field-nodes-repository) | chaîne | Adresse du dépôt pour un nœud Git. |
| <a id="field-nodes-source"></a>[`nodes.source`](#field-nodes-source) | `registry` ou `git` | Sélectionne les champs propres à la source du nœud. |
| <a id="field-nodes-version"></a>[`nodes.version`](#field-nodes-version) | chaîne de version | Version exacte sélectionnée pour un nœud du Registre. |
| <a id="field-root-requirements-digest"></a>[`root-requirements-digest`](#field-root-requirements-digest) | chaîne d'empreinte | Lien généré vers les dépendances racines déclarées. |
| <a id="field-roots"></a>[`roots`](#field-roots) | tableau de tables | Liens entre les racines déclarées et les nœuds sélectionnés. |
| <a id="field-roots-alias"></a>[`roots.alias`](#field-roots-alias) | chaîne | Alias local au projet d'une racine déclarée. |
| <a id="field-roots-declared"></a>[`roots.declared`](#field-roots-declared) | table | Exigence normalisée initialement déclarée par le projet. |
| <a id="field-roots-declared-branch"></a>[`roots.declared.branch`](#field-roots-declared-branch) | chaîne | Sélecteur de branche Git déclaré, s'il est sélectionné. |
| <a id="field-roots-declared-commit"></a>[`roots.declared.commit`](#field-roots-declared-commit) | identifiant complet d'objet Git | Sélecteur de commit Git exact déclaré, s'il est sélectionné. |
| <a id="field-roots-declared-compatible"></a>[`roots.declared.compatible`](#field-roots-declared-compatible) | chaîne de version | Sélecteur compatible du Registre déclaré, s'il est sélectionné. |
| <a id="field-roots-declared-exact"></a>[`roots.declared.exact`](#field-roots-declared-exact) | chaîne de version | Sélecteur exact du Registre déclaré, s'il est sélectionné. |
| <a id="field-roots-declared-name"></a>[`roots.declared.name`](#field-roots-declared-name) | chaîne | Nom déclaré du paquet du Registre. |
| <a id="field-roots-declared-publisher"></a>[`roots.declared.publisher`](#field-roots-declared-publisher) | chaîne | Éditeur déclaré du paquet du Registre. |
| <a id="field-roots-declared-registry"></a>[`roots.declared.registry`](#field-roots-declared-registry) | chaîne | Identifiant du Registre logique déclaré. |
| <a id="field-roots-declared-repository"></a>[`roots.declared.repository`](#field-roots-declared-repository) | chaîne | Adresse du dépôt Git déclaré. |
| <a id="field-roots-declared-source"></a>[`roots.declared.source`](#field-roots-declared-source) | `registry` ou `git` | Sélectionne les champs propres à la source déclarée. |
| <a id="field-roots-declared-tag"></a>[`roots.declared.tag`](#field-roots-declared-tag) | chaîne | Sélecteur d'étiquette Git déclaré, s'il est sélectionné. |
| <a id="field-roots-node"></a>[`roots.node`](#field-roots-node) | chaîne | Identifiant du nœud sélectionné pour cette racine déclarée. |

## Code source

- [TomlParser.cpp : analyse du graphe du fichier de verrouillage](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/TomlParser.cpp)

## Documentation associée

- [Référence des manifestes](/docs/toolchain/manifests/)
