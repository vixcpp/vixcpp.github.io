# `vix install`

`vix install` acquiert et matérialise le graphe exact des dépendances inscrit dans le `vix.lock` d'un projet natif. La commande vérifie la cohérence du verrou avec `vix.toml`, contrôle le contenu et rend les paquets disponibles pour [`vix build`](/docs/toolchain/commands/build/). Elle ne résout pas de nouvelles versions, ne modifie ni le manifeste ni le verrou et ne compile aucune cible.

Cette page examine Vix `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6` et le CLI `076a8be52e91219d7ed5425770acf73f28750440`. Les tests locaux sous Linux ont utilisé l'installation distincte `vix 3.0.0-dev.127227c`.

## Syntaxe publique

```console
$ vix install --help
Usage:
  vix install [--offline]

Materialize the exact package graph in vix.lock.
  --offline   Use verified local locked content only; never access package sources.
```

Exécutez la commande dans le répertoire d'un projet natif. `--offline` est la seule option propre à l'installation et ne peut apparaître qu'une fois. Les noms de paquets et les options non prises en charge sont refusés. Le CLI public traite `--help` avant l'analyse des arguments de la commande.

## Installer un projet verrouillé

Dans un projet natif existant, `vix.toml` déclare les dépendances directes, les utilisations de cibles exportées et les cibles du projet. Le fichier `vix.lock` généré enregistre les versions exactes du Registre ou les commits Git résolus, les arêtes du graphe et les empreintes du contenu. Conservez les deux fichiers lorsque vous partagez le projet. Depuis sa racine, exécutez :

```console
$ vix install
$ vix build
$ vix run
```

L'installation vérifie le manifeste et le verrou, obtient le contenu manquant, le vérifie et matérialise le graphe verrouillé pour le moteur de construction natif. Elle ne compile pas les cibles ; la construction suivante s'en charge. Une seconde installation peut réutiliser le contenu vérifié. Si le projet déclare des paquets mais ne possède pas de verrou à jour, résolvez-les avec [`vix update`](/docs/toolchain/commands/update/) au lieu de demander à install de choisir les versions. Consultez les références du [manifeste](/docs/toolchain/manifests/vix-toml/) et du [fichier de verrouillage](/docs/toolchain/manifests/vix-lock/) pour leurs formats complets.

## Sélection, intégrité et stockage

Le manifeste déclare les dépendances racines et leur utilisation par les cibles. Le verrou enregistre les versions du Registre ou les commits Git sélectionnés, les arêtes de dépendance, les identités des nœuds et les empreintes du contenu. L'installation exige un verrou **à jour**, dont les dépendances racines correspondent au manifeste. Elle ne répare pas un verrou absent ou périmé. [`vix update`](/docs/toolchain/commands/update/) résout à nouveau les dépendances ; [`vix add`](/docs/toolchain/commands/add/) ajoute une dépendance racine.

Le magasin de contenu partagé utilise actuellement `XDG_CACHE_HOME/vix/package-content` ou, si cette variable n'est pas définie, `HOME/.cache/vix/package-content`. Le contenu vérifié est matérialisé sous `.vix/packages` dans le projet ; l'état de construction natif est séparé sous `.vix/build`. Ces chemins décrivent l'implémentation examinée, pas une interface de stockage permanente. Tous les nœuds verrouillés, y compris les dépendances transitives, entrent dans le plan de contenu. Les objets en cache sont contrôlés par rapport à leurs identifiants de contenu.

L'installation en ligne depuis le Registre charge une configuration de Registre de confiance et des métadonnées authentifiées. Elle compare une version et une empreinte verrouillées aux métadonnées actuelles de publication et refuse les versions révoquées, même si elles sont en cache. Le contenu Git est acquis au commit verrouillé. Le verrou fixe la sélection des dépendances, mais pas la reproductibilité binaire entre compilateurs, cibles ou chaînes d'outils. L'intégrité et la confiance envers l'éditeur ne garantissent pas la sûreté du code. Le moteur de construction peut compiler ultérieurement le code source du paquet.

## Mode hors ligne

`--offline` interdit l'acquisition depuis le Registre et les sources Git. Un verrou à jour et tous les objets de contenu nécessaires doivent néanmoins être disponibles localement. L'installateur valide les objets en cache par leurs identifiants de contenu et consulte l'état local authentifié des révocations. L'absence de contenu produit [`error[P1002]`](/docs/diagnostics/P1002/) ; acquérez-le en ligne avant de réessayer hors ligne. Un contenu corrompu n'est pas réutilisé silencieusement. Un client déconnecté ne peut pas connaître une nouvelle révocation, mais une révocation authentifiée précédemment reste effective. `--offline` est une règle de disponibilité du contenu, pas un moyen de contourner la confiance envers le Registre.

## États du verrou et échecs

Un projet sans dépendance et sans verrou renvoie `nothing to install`. Lorsque des paquets sont déclarés, les états suivants sont refusés avant qu'une installation puisse réussir :

| Entrée | Diagnostic observé | Correction |
|---|---|---|
| Verrou absent | [`error[P1001]`](/docs/diagnostics/P1001/) | Résoudre un graphe et conserver son verrou |
| Verrou vide | [`error[M0000]`](/docs/diagnostics/M0000/) | Restaurer un verrou valide |
| TOML mal formé | [`error[M1001]`](/docs/diagnostics/M1001/) | Le corriger ou le régénérer |
| Dépendance modifiée | [`error[P0000]`](/docs/diagnostics/P0000/) | Résoudre à nouveau à partir du manifeste |
| Verrou obsolète sans dépendance | [`error[P0000]`](/docs/diagnostics/P0000/) | Examiner et supprimer l'état obsolète |
| `vix.toml` absent | [`error[M1002]`](/docs/diagnostics/M1002/) | Exécuter la commande dans un projet natif |

L'installation ne peut réparer un verrou absent ou périmé. Un argument invalide produit [`error[A0000]`](/docs/diagnostics/A0000/) et le code de sortie 2. Les échecs de validation du verrou laissent généralement les octets du manifeste et du verrou inchangés. Une acquisition ou une matérialisation ultérieure peut toutefois laisser des objets en cache ou des répertoires de paquets dans le projet après un échec ; aucun retour en arrière inconditionnel de l'état du contenu n'est garanti. Corrigez la cause, réessayez et examinez l'état du projet avant de construire.

## Options

| Option | Effet |
|---|---|
| [`--offline`](#offline) | Utiliser le contenu local verrouillé et vérifié sans accéder aux sources des paquets. |
| [`--help`](#help) | Afficher l'aide publique de la commande. |

### `--offline`

L'option ne prend aucune valeur et n'a pas d'alias court. Sa répétition échoue à la validation. Sans elle, les nœuds du Registre déclenchent les contrôles actuels et authentifiés de leur cycle de vie, et le contenu manquant peut être acquis. Une installation en ligne limitée à Git ne nécessite pas de configuration du Registre. Les autres options propres aux paquets ne sont pas des options publiques d'install.

### `--help`

Le CLI public intercepte `--help` et `vix help install` pour afficher l'aide présentée ci-dessus. Aucun paquet n'est installé. Le comportement global du CLI figure dans les [options globales des commandes](/docs/toolchain/commands/global/).

## Cycle de vie des dépendances

| Commande | Dépendances racines du manifeste | Sélection du verrou | Contenu acquis | Artefacts de construction |
|---|---|---|---|---|
| [`vix add`](/docs/toolchain/commands/add/) | En ajoute une | Résout le graphe | Aucune installation | Inchangés |
| [`vix remove`](/docs/toolchain/commands/remove/) | En supprime une | Élague le graphe | Conservé | Pas de reconstruction immédiate |
| `vix install` | Inchangées | Exige un verrou à jour | Acquiert et matérialise | Aucune compilation |
| [`vix update`](/docs/toolchain/commands/update/) | Inchangées | Résout à nouveau le graphe | Aucune installation | Pas de reconstruction immédiate |
| [`vix build`](/docs/toolchain/commands/build/) | Inchangées | Utilise l'état des dépendances | Utilise les paquets disponibles | Construit les cibles |

Le besoin d'accès réseau dépend de la source et de l'état du cache. Remove et update ne suppriment pas automatiquement le contenu en cache.

## Code source

- [NativePackageInstallCommand.cpp: répartition publique et vérifications des sources](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativePackageInstallCommand.cpp)
- [NativePackageInstall.cpp: validation du verrou, acquisition et matérialisation](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativePackageInstall.cpp)
- [ProjectLockState.cpp: concordance du manifeste et du verrou](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/ProjectLockState.cpp)
- [PackageContentAcquisition.cpp: planification du contenu verrouillé](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/PackageContentAcquisition.cpp)

## Documentation associée

- [`vix add`](/docs/toolchain/commands/add/)
- [`vix remove`](/docs/toolchain/commands/remove/)
- [`vix update`](/docs/toolchain/commands/update/)
- [`vix build`](/docs/toolchain/commands/build/)
- [Dépendances](/docs/toolchain/dependencies/)
- [Registre](/docs/toolchain/registry/)
- [`vix.toml`](/docs/toolchain/manifests/vix-toml/)
- [`vix.lock`](/docs/toolchain/manifests/vix-lock/)
- [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/)
- [Diagnostics](/docs/diagnostics/)
