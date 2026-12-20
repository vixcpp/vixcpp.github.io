# Files

Le Domaine Files fournit des opérations synchrones sur les fichiers et les répertoires. Il couvre la manipulation des chemins, les entrées et sorties binaires et UTF-8, le positionnement dans un fichier, l’examen des métadonnées, la création et le parcours des répertoires, ainsi que la copie, le renommage et la suppression.

Ce chapitre décrit l’implémentation de Files conservée par Vix 3.0.2 depuis Vix 3.0.1, à la révision du code source [`bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c`](https://github.com/vixcpp/vix/tree/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files). L’[historique des versions](/releases/) et les [références d’API concernées](/docs/reference/files/) distinguent le comportement de Vix 3.0.0. Les exemples exécutés avec une version antérieure conservent l’indication de cette version.

L’interface publique se trouve dans l’espace de noms `vix::files` et est accessible par `<vix/files/Files.hpp>`. Files exige C++20 et dépend de Vix Standard. Il ne dépend pas des autres Domaines Vix.

## Chemins et fichiers ouverts

Un `Path` représente un chemin de système de fichiers. Sa construction à partir d’un texte UTF-8 valide l’entrée sans accéder au système de fichiers. Des opérations comme `parent()`, `joined()` et `lexically_normal()` manipulent la représentation du chemin, pas l’objet qu’il désigne.

Ouvrir un chemin avec `open()` renvoie un `Result<File>`. Un `File` possède un descripteur de fichier natif et le libère lors de sa destruction. Il ne peut pas être copié, mais sa propriété peut être transférée par construction avec déplacement. Utilisez explicitement `close()` lorsque l’application doit observer une erreur survenant à la fermeture.

Un chemin n’établit pas l’identité d’un objet du système de fichiers. Deux chemins différents peuvent désigner le même fichier, et un chemin peut désigner un autre objet à la prochaine ouverture.

## Lecture et écriture

`read_all()` lit un fichier sous forme d’octets, tandis que `read_utf8()` lit son contenu et valide son encodage UTF-8. Les deux exigent un `ReadLimit` exprimé en octets. Si le contenu dépasse cette limite, l’opération échoue au lieu de renvoyer des données tronquées. La limite porte sur le contenu accepté, pas sur la mémoire totale allouée par l’opération.

Pour les fichiers qui ne doivent pas être chargés entièrement en mémoire, ouvrez un `File` et utilisez `read_some()` ou `write_some()` avec des tampons fournis par l’appelant. Ces opérations renvoient le nombre d’octets transférés ; l’appelant doit traiter les transferts partiels. Un fichier ouvert prend aussi en charge le positionnement avec `seek()` et `tell()`.

L’ouverture ou l’écriture d’un fichier exige une politique explicite. `OpenOptions` précise l’accès et la disposition d’ouverture, tandis que `WriteOptions` distingue la création d’un nouveau fichier du remplacement d’un fichier existant. Le remplacement tronque la destination. Un échec d’écriture ultérieur peut la laisser partiellement écrite.

## Opérations sur le système de fichiers

`info()` renvoie le type d’un objet du système de fichiers et, lorsque ces données sont disponibles, sa taille et sa dernière date de modification. `exists()` distingue une cible absente d’un échec à déterminer son existence. Aucune de ces opérations ne réserve l’objet pour une utilisation ultérieure.

Les répertoires peuvent être créés séparément ou avec leurs parents manquants. `iterate()` ouvre un répertoire pour le parcourir sans récursion et renvoie ses entrées une par une. Leur ordre n’est pas spécifié et le répertoire peut changer pendant le parcours.

Files fournit aussi des opérations pour copier le contenu de fichiers, renommer des entrées et supprimer des fichiers et des répertoires. Un renommage exige que la source et la destination se trouvent sur le même système de fichiers ; il ne se rabat pas sur une copie suivie de la suppression de la source.

## Erreurs et effets de bord

Les opérations susceptibles d’échouer pendant une exécution ordinaire renvoient un `vix::Result`. Les identités d’erreur définies dans `vix/files/Errors.hpp` permettent aux applications de distinguer, par exemple, un fichier absent, un refus d’accès ou une limite de lecture, sans examiner le texte des messages de diagnostic.

Une violation de contrat est différente d’un échec opérationnel. Lire depuis un `File` fermé, par exemple, termine le processus. Un échec d’allocation soumis à la politique d’allocation du Standard n’est pas non plus une erreur Files récupérable.

Les opérations sur les fichiers ne sont généralement pas transactionnelles. Un échec d’écriture, de copie, de création de répertoire ou de suppression récursive peut laisser des modifications dans le système de fichiers. La réussite d’une écriture de haut niveau ne signifie pas que les données sont enregistrées durablement. `File::flush()` demande une synchronisation native, mais Files ne fournit aucun protocole de récupération après incident.

## Plateformes prises en charge et limites actuelles

Files possède des fournisseurs natifs pour Linux, macOS et Windows. Le fournisseur POSIX est aussi configuré pour Android (ARM64 et x86-64, API 21 ou ultérieure) et WASI Preview 2 (`wasm32-wasip2`). Sous WASI, l’accès au système de fichiers dépend des capacités accordées par l’hôte. La syntaxe des chemins, les permissions, les limites du système de fichiers et certaines sémantiques d’opération varient selon la plateforme.

Files ne fournit ni entrées et sorties asynchrones, ni annulation, ni échéances, ni verrouillage de fichiers, ni mises à jour transactionnelles, ni isolation du système de fichiers. La manipulation lexicale des chemins ne doit pas servir de mécanisme d’autorisation.

Vix 3.0.1 corrige les défauts documentés de Vix 3.0.0 concernant la copie d’un fichier sur lui-même, le nettoyage de la destination et le parcours récursif POSIX. La copie et la suppression exigent toujours que l’application tienne compte des changements de chemin concurrents, des suppressions partielles et de la durabilité. Voir [Garanties et limites](/docs/domains/files/guarantees-and-limitations/) pour la portée de ces restrictions.

## Pour aller plus loin

Commencez par [Premiers pas](/docs/domains/files/getting-started/) pour écrire et lire un fichier. Les pages [Chemins](/docs/domains/files/paths/), [Propriété des ressources](/docs/domains/files/resource-ownership/) et [Gestion des erreurs](/docs/domains/files/error-handling/) présentent les concepts communs au reste du Domaine.

Pour les applications sensibles à l’utilisation des ressources, consultez [Entrées et sorties progressives](/docs/domains/files/streaming-io/) et [Mémoire et performances](/docs/domains/files/memory-and-performance/). Consultez [Plateformes prises en charge](/docs/domains/files/platform-support/) avant de choisir une cible de déploiement, ainsi que la [référence de l’API](/docs/domains/files/api-reference/) pour les types et signatures publics.

## Code source

- [Files.hpp](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Files.hpp) est l’en-tête public commun.
- [FilesCommon.cpp](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesCommon.cpp) contient la logique partagée ; [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp) et [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp) implémentent les opérations natives.

## Documentation associée

- [Premiers pas](/docs/domains/files/getting-started/) présente un programme complet.
- [Référence de l’API Files](/docs/reference/files/) documente chaque identité publique.
