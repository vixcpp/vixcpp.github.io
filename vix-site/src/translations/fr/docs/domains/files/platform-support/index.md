# Plateformes prises en charge

Files expose la même interface C++ publique sur ses cibles configurées, mais les opérations de système de fichiers sont effectuées par le fournisseur natif choisi à la compilation. Celui-ci détermine l'interprétation des chemins, l'ouverture des fichiers, l'obtention des entrées de répertoire et la traduction des erreurs natives en erreurs Vix. Un programme qui compile sur deux cibles peut néanmoins rencontrer des comportements différents de leurs systèmes de fichiers. Les descriptions des fournisseurs ci-dessous correspondent au code source de Vix 3.0.1 ; les exécutions locales d'exemples mentionnées plus loin ont utilisé une version de développement antérieure.

Files nécessite C++20 et se lie à Vix Standard. Il ne dépend pas des domaines Network, Process, Concurrency, HTTP ou TLS.

## Sélection de la cible

Le fournisseur est choisi par le `CMakeLists.txt` du domaine. L'interface publique ne permet pas de changer de fournisseur à l'exécution.

| Cible | Fournisseur | Conditions imposées par la configuration de compilation de Files |
| --- | --- | --- |
| Linux | POSIX | `CMAKE_SYSTEM_NAME=Linux` |
| macOS | POSIX | `CMAKE_SYSTEM_NAME=Darwin` |
| Windows | Windows | `WIN32` |
| Android | POSIX | `arm64-v8a` ou `x86_64` ; niveau d'API 21 ou ultérieur |
| WASI Preview 2 | POSIX au moyen de wasi-libc | `CMAKE_SYSTEM_NAME=WASI` ; cible du compilateur `wasm32-wasip2` |

La configuration rejette les autres systèmes au lieu de sélectionner un fournisseur de repli. En particulier, aucun fournisseur n'est configuré pour FreeBSD, iOS, les cibles sans système d'exploitation ou un RTOS. La branche WASI n'accepte pas `wasm32-wasip1`.

Les branches Linux, macOS et Windows ne définissent pas de listes d'architectures autorisées. Cela ne signifie ni que chaque architecture, compilateur ou ABI a été testé, ni qu'une distribution SDK officielle existe pour chaque combinaison. Consultez la [documentation des plateformes](/docs/platforms/) pour connaître les cibles des distributions prises en charge par la version de Vix utilisée.

Dans une compilation du code source de Vix, l'alias CMake est `vix::files`. Le paquet CMake installé exporte la cible sous le nom `vix::vix_files` ; ces noms sont différents. Dans leur contexte respectif, les deux cibles transmettent l'exigence C++20, les répertoires d'en-têtes publics et la dépendance à Standard. Les en-têtes installés excluent les deux en-têtes d'intégration `detail/`.

Un projet CMake externe utilisant un SDK installé peut demander explicitement Files :

```cmake
find_package(Vix CONFIG REQUIRED COMPONENTS Files)
add_executable(app main.cpp)
target_link_libraries(app PRIVATE vix::vix_files)
```

Configurez ce projet externe en indiquant le préfixe du SDK voulu dans `CMAKE_PREFIX_PATH`. Cette cible et la recherche du paquet ont été vérifiées avec le SDK de développement Linux installé. Les applications Vix natives utilisent `vix.toml` et `vix build` ou `vix run`, comme indiqué dans [Premiers pas](/docs/domains/files/getting-started/).

## Fournisseurs natifs

Linux, macOS et Android utilisent `FilesPosix.cpp`. Sur WASI, ce même fichier source est compilé avec les fonctions de système de fichiers exposées par wasi-libc. Windows utilise `FilesWindows.cpp`, qui combine les API Win32, la bibliothèque d'exécution C et `std::filesystem`. Les lectures et écritures de fichiers entiers ainsi que la validation UTF-8 sont implémentées dans le fichier commun `FilesCommon.cpp`.

Le tableau suivant décrit l'implémentation actuelle sans imposer de nouvelles exigences aux futurs fournisseurs.

| Opération | Fournisseur POSIX | Fournisseur Windows |
| --- | --- | --- |
| Ouvrir un fichier | `open()` et `fstat()` | `CreateFileW()`, inspection du handle et `_open_osfhandle()` |
| Transférer des octets | `read()`, `write()` | `_read()`, `_write()` |
| Positionner un fichier | `lseek()` | `_lseeki64()` |
| Synchroniser les écritures | `fsync()` | `_commit()` |
| Fermer un fichier | `close()` | `_close()` |
| Examiner les métadonnées | `stat()` | Statut, taille et date de modification par `std::filesystem` |
| Énumérer un répertoire | `opendir()`, `readdir()` | `std::filesystem::directory_iterator` |
| Renommer une entrée | `rename()` | `MoveFileExW()` |

Ces correspondances expliquent certaines différences observables. Sur POSIX, par exemple, l'itérateur de répertoire peut signaler une erreur provenant d'un appel explicite à `closedir()`. L'implémentation Windows libère son `std::filesystem::directory_iterator` sans exposer de résultat de fermeture native équivalent. Le modèle public de propriété est commun, mais les fournisseurs actuels n'offrent pas des diagnostics identiques à la fermeture.

Le fournisseur Windows ouvre les fichiers en mode binaire. Files ne traduit pas les fins de ligne en mode texte et ne convertit pas le contenu des fichiers dans un encodage texte propre à la plateforme. `read_utf8()` et `write_utf8()` valident l'UTF-8 indépendamment de la représentation native des chemins.

## Chemins et noms de fichiers

Sur POSIX, un chemin est stocké sous forme d'une suite d'octets natifs. Le constructeur public `Path::from_utf8()` accepte un texte UTF-8 valide sans caractère NUL incorporé. Un parcours de répertoire peut néanmoins découvrir un nom natif impossible à représenter en UTF-8. L'entrée correspondante peut être conservée comme `Path` et utilisée dans des opérations ultérieures du système de fichiers ; l'appel de `to_utf8()` sur ce chemin échoue avec `errors::path_not_utf8`.

Windows convertit les chemins UTF-8 publics en chemins à caractères larges pour l'accès natif. L'itération de répertoire reconvertit les noms natifs en UTF-8 et signale une erreur si cette conversion ne peut pas se faire sans perte. Les applications doivent traiter les échecs de conversion au lieu de substituer une représentation destinée au diagnostic à un chemin.

La classification des chemins diffère aussi selon le fournisseur.

| Texte du chemin | Classification POSIX | Classification Windows dans Files |
| --- | --- | --- |
| `data/file.txt` | Relatif | Relatif |
| `/data/file.txt` | Absolu | Absolu |
| `C:/data/file.txt` | Relatif | Absolu |
| `C:data.txt` | Relatif | Relatif |
| `data\file.txt` | Relatif ; la barre oblique inverse est un octet littéral | Relatif ; la barre oblique inverse est un séparateur |
| `//server/share/file.txt` | Absolu | Absolu |

Sur Windows, un séparateur initial ne désigne pas nécessairement un chemin pleinement qualifié, indépendant du lecteur courant. La classification `is_absolute()` est lexicale et ne prouve pas que la résolution soit indépendante de l'état du processus.

Pour construire des chemins dans une application, préférez `Path::joined()` à la concaténation manuelle de séparateurs. L'argument de droite doit respecter la précondition imposant un chemin relatif. La jointure et la normalisation ne vérifient pas les permissions du système de fichiers, n'établissent pas de confinement et ne résolvent pas les liens symboliques.

Les restrictions sur les noms de fichiers, les longueurs maximales des chemins, les noms réservés, la sensibilité à la casse et la normalisation Unicode dépendent de l'environnement cible. Le système d'exploitation peut rejeter un chemin UTF-8 pourtant valide. De même, deux représentations différentes peuvent désigner le même objet natif. Voir [Chemins](/docs/domains/files/paths/) pour les opérations lexicales et leurs cas limites actuels.

## Permissions et ouverture de fichiers

Sur POSIX, le fournisseur demande le mode `0666` à la création d'un fichier et le mode `0777` à celle d'un répertoire. Les permissions obtenues dépendent de l'umask du processus, des permissions héritées et des règles du système de fichiers. Les options publiques ne permettent pas d'indiquer explicitement un mode ou une ACL.

Sur Windows, le fournisseur utilise les attributs de sécurité par défaut lors de la création et demande `FILE_SHARE_READ`, `FILE_SHARE_WRITE` et `FILE_SHARE_DELETE` à l'ouverture d'un fichier. D'autres handles ouverts, les ACL et les restrictions natives de partage peuvent néanmoins empêcher l'accès ou le remplacement. Posséder un `File` ne constitue pas un verrou exclusif sur l'objet sous-jacent.

Le fournisseur POSIX utilise `O_APPEND` pour les modes d'ajout. Le fournisseur Windows transmet `_O_APPEND` à la bibliothèque d'exécution C. Les applications ne doivent pas en déduire une garantie portable qu'un enregistrement écrit en plusieurs appels restera indivisible en présence de plusieurs rédacteurs.

Les ouvertures en écriture demandent une protection contre les liens sur le dernier composant du chemin, au moyen de `O_NOFOLLOW` sur POSIX et de `FILE_FLAG_OPEN_REPARSE_POINT` sur Windows, suivie de vérifications du type natif. Ces mécanismes n'établissent pas de frontière de sécurité pour le chemin entier. Certaines vérifications interviennent après l'ouverture de la ressource, et les modifications concurrentes de l'espace des noms ne sont pas couvertes par la garantie Files. Consultez les [considérations de sécurité](/docs/domains/files/security/) avant d'utiliser des chemins influencés par des données externes.

## Android

Android utilise le fournisseur POSIX au moyen du NDK et de Bionic. La configuration de compilation accepte `arm64-v8a` et `x86_64`, et rejette un niveau d'API inférieur à 21. Elle rejette également les configurations où le niveau d'API ne peut pas être déterminé à partir de la chaîne d'outils active.

Le domaine agit sur les chemins de système de fichiers accessibles au processus. Il ne demande pas les permissions Android à l'exécution, n'accorde pas l'accès au stockage partagé et n'implémente pas le Storage Access Framework. Un URI de contenu n'est pas un chemin natif qui puisse être transmis directement à `Path::from_utf8()` puis ouvert par Files. Les applications qui reçoivent des ressources par les interfaces propres à Android doivent gérer cette intégration séparément.

Choisissez un emplacement de stockage avec les fonctions de l'environnement applicatif Android. Un chemin accessible à un exécutable natif lancé pendant le développement peut être inaccessible à une application installée avec d'autres permissions. Une compilation réussie pour une ABI Android ne prouve pas que l'application possède l'accès nécessaire au stockage.

La qualification de la version Vix 3.0.1 n'a pas établi l'exécution d'applications Android sur des appareils physiques. En particulier, la compilation pour la cible ne prouve pas l'accès aux emplacements de stockage d'une application déployée.

## WASI Preview 2

WASI est un environnement d'exécution fondé sur des capacités. Les appels de système de fichiers d'apparence POSIX employés par Files sont associés par wasi-libc aux ressources rendues disponibles par l'hôte. Un chemin invité commençant par `/` n'implique pas l'accès à la racine du système de fichiers hôte.

La compilation de Files exige la cible de compilateur `wasm32-wasip2`. L'hôte doit accorder l'accès aux chemins nécessaires à l'application ; un répertoire préouvert est l'un des moyens de le faire.

Un chemin construit avec succès dans un programme invité peut tout de même échouer à l'ouverture si l'hôte n'a pas accordé la capacité nécessaire. Lorsque la constante d'erreur native `ENOTCAPABLE` est disponible, la traduction des erreurs POSIX l'associe à `errors::permission_denied` ; `EACCES` et `EPERM` sont associés à la même identité.

Les exemples locaux consignés pour cette page n'ont pas exécuté le fournisseur WASI. La version Vix 3.0.1 a fait l'objet de vérifications plus limitées pour cette cible ; elles n'établissent pas que toutes les opérations Files réussissent avec toutes les configurations d'hôte.

Les autorisations accordées par l'hôte et son comportement à l'exécution déterminent quelles opérations de système de fichiers peuvent réussir. Files ne crée pas ces autorisations et ne fournit pas de second mécanisme d'isolation.

## Métadonnées et positionnement dans les fichiers

Le fournisseur POSIX obtient l'horodatage de modification à partir de `st_mtimespec` sur macOS et de `st_mtim` sur ses autres cibles. Windows utilise `std::filesystem::last_write_time()` et convertit l'horloge du système de fichiers en horloge système. Cette conversion repose actuellement sur des observations des deux horloges et ne doit pas être considérée comme une conversion exacte entre plateformes.

`FileInfo::last_modified()` est facultatif. Sa représentation `WallInstant` utilise un nombre signé de nanosecondes sur 64 bits depuis l'époque Unix, mais la précision et la plage natives de l'horodatage peuvent différer. La conversion POSIX présente encore un cas limite arithmétique près des bornes de cette représentation. La conversion Windows demande aussi une validation supplémentaire pour les valeurs extrêmes. Voir [Métadonnées](/docs/domains/files/metadata/).

`File::seek()` accepte un décalage signé sur 64 bits et retourne une position non signée sur 64 bits en cas de réussite. Le fournisseur POSIX convertit le décalage en `off_t` natif ; Windows le transmet à `_lseeki64()`. La prise en charge de toutes les valeurs possibles du décalage public n'est pas garantie. Le type de décalage natif, la taille maximale du système de fichiers et les restrictions du système d'exploitation peuvent imposer des bornes plus étroites.

Le positionnement dans de grands fichiers et des fichiers clairsemés a été exercé sur Linux x86-64. Le comportement sur les grands fichiers reste non vérifié sur les autres cibles configurées. Files expose la taille logique du fichier, pas son allocation physique sur disque ni une interface portable de gestion des fichiers clairsemés.

## Erreurs et comportement natif

Les identités d'erreur publiques sont communes aux fournisseurs. Les implémentations actuelles traduisent les échecs natifs à partir de différents ensembles de codes : POSIX utilise `errno`, tandis que Windows utilise, selon l'opération, des erreurs Win32, des erreurs de la bibliothèque d'exécution C et des valeurs `std::error_code`.

Par exemple, la traduction POSIX comporte des correspondances explicites pour les opérations interrompues, les échecs d'entrée-sortie du périphérique, les systèmes de fichiers en lecture seule et, lorsque ces codes existent, l'épuisement du quota. Toutes ces conditions n'ont pas de correspondance équivalente dans l'implémentation Windows. Les échecs natifs non reconnus peuvent conserver l'identité de repli propre à l'opération.

Traitez une identité d'erreur lorsque l'application dispose d'une politique de récupération définie pour cette condition, et prévoyez un traitement de repli pour les autres échecs. Les messages de diagnostic ne constituent pas une interface portable de classification des erreurs. Voir [Gestion des erreurs](/docs/domains/files/error-handling/).

Le fournisseur POSIX utilise `rename()` ; le fournisseur Windows utilise `MoveFileExW()` avec les indicateurs de remplacement et d'écriture immédiate, sans activer de repli par copie. Files n'implémente pas les déplacements entre systèmes de fichiers sous forme de copie suivie d'une suppression. Les indicateurs Windows n'établissent pas de garantie portable de durabilité du renommage après un incident.

## Capacités du système de fichiers

Un système d'exploitation pris en charge peut monter des systèmes de fichiers aux comportements très différents. Les limites de taille des fichiers, les types d'entrées de répertoire, la précision des horodatages, la prise en charge des liens, la mise en cache et le comportement des opérations concurrentes peuvent dépendre du système de fichiers monté, et pas seulement du système d'exploitation.

Ne déduisez pas de la seule plateforme la prise en charge des liens symboliques, de l'allocation clairsemée, du remplacement atomique ou d'une propriété de durabilité particulière. En particulier, un `flush()` réussi demande une synchronisation native ; il ne constitue pas un protocole complet de récupération après incident. Les systèmes de fichiers accessibles par le réseau, les supports amovibles et les ressources WASI fournies par l'hôte peuvent avoir des propriétés opérationnelles différentes de celles d'un disque local.

Files est synchrone sur tous les fournisseurs configurés. Aucune de ces cibles n'ajoute d'interface Files d'annulation, d'échéance, de verrouillage portable des fichiers ou de garantie de latence en temps réel strict.

## Portée de la validation

Ce tableau présente l'exercice local antérieur de documentation avec `vix 3.0.0-dev.127227c`. Il s'agit d'éléments historiques relatifs aux exemples, et non de la matrice de qualification de la version Vix 3.0.1.

| Cible | État de la validation |
| --- | --- |
| Linux x86-64 | Le fournisseur a été compilé et des exemples Files ordinaires ont été exécutés avec la CLI de développement avant les corrections de Vix 3.0.1. |
| Autres architectures Linux, macOS et Windows | Le code source du fournisseur a été examiné ; ces exemples locaux n'ont pas été exécutés sur ces hôtes. |
| Android | Le code source de la cible a été examiné ; ces exemples locaux n'ont pas été exécutés sur un appareil physique. |
| WASI Preview 2 | Le code source de la cible a été examiné ; ces exemples locaux n'ont pas été exécutés sur un hôte WASI. |

La CLI native installée utilisée par ces exemples porte une révision de développement différente de celle du code source de Vix 3.0.1 décrit plus haut. Son exécution sur Linux ne valide pas le comportement sur Android, WASI, macOS ou Windows. Séparément, la [qualification de la version Vix 3.0.1](/releases/v3.0.1/) a testé chaque archive hôte complète sur son exécuteur CI désigné, exercé la compilation des cibles à partir de l'archive Linux x86-64 et consigné ses limites d'exécution.

Vix 3.0.1 a corrigé les défauts de Vix 3.0.0 documentés concernant les copies de la source sur elle-même, la préservation de la destination et la suppression récursive POSIX. Files présente encore des limites propres aux fournisseurs concernant la gestion des ressources, les modifications concurrentes des chemins, les suppressions partielles et la durabilité. Consultez [Garanties et limites](/docs/domains/files/guarantees-and-limitations/) et les [historiques des versions](/docs/reference/files/) avant de déployer des opérations destructives.

Pour qualifier une nouvelle cible, exécutez les tests fonctionnels avec le compilateur et l'environnement d'exécution voulus, puis exercez les emplacements de stockage, les permissions, les conventions de noms de fichiers, les tailles maximales et les conditions d'échec réels de l'application. La compilation croisée vérifie la construction du programme ; les tests d'exécution établissent le comportement dans l'environnement de déploiement.

## Code source

- La [configuration CMake de Files](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/CMakeLists.txt) sélectionne les fournisseurs et les exigences des cibles.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp) et [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp) implémentent les opérations natives de Vix 3.0.1.

## Documentation associée

- La [présentation des plateformes](/docs/platforms/) décrit les cibles des distributions publiées.
- [Garanties et limites](/docs/domains/files/guarantees-and-limitations/) présente les restrictions actuelles et les distingue des comportements historiques corrigés.
