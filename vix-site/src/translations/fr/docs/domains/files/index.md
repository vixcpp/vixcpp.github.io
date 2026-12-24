# Files

Dans Vix 3.0.2, le Domaine Files fournit des opérations synchrones sur les fichiers et les répertoires. Il couvre la manipulation des chemins, les entrées et sorties binaires et UTF-8, le positionnement dans un fichier, l’examen des métadonnées, la création et le parcours des répertoires, ainsi que la copie, le renommage et la suppression.

L’interface publique se trouve dans l’espace de noms `vix::files` et est accessible par `<vix/files/Files.hpp>`. Files exige C++20 et utilise le [Standard Vix](/docs/standard/) pour les résultats et les erreurs. Son composant SDK dépend directement du Standard, sans exiger un autre Domaine. Sélectionnez `Files` pour une cible native dans le [manifeste du projet](/docs/toolchain/manifests/vix-toml/#field-targets-sdk) ; le [guide du système de construction](/docs/toolchain/build-system/) explique la visibilité des dépendances.

## Chemins et fichiers ouverts

Un [`Path`](/docs/reference/files/types/path/) possède la représentation d’un chemin. Sa construction à partir d’un texte UTF-8 valide l’entrée sans accéder au système de fichiers. Ses opérations lexicales manipulent la représentation, pas l’objet désigné. La page [Chemins](/docs/domains/files/#paths) explique les écritures propres aux plateformes et les limites de sécurité.

[`open()`](/docs/reference/files/functions/open/) renvoie un `Result<File>`. Un [`File`](/docs/reference/files/types/file/) possède un descripteur natif, le libère à la destruction et peut être déplacé mais pas copié. Appelez explicitement [`close()`](/docs/reference/files/types/file/close/) pour observer une erreur de fermeture. [Propriété des ressources](/docs/domains/files/#resource-ownership) couvre les handles et les itérateurs.

Un chemin n’établit pas l’identité d’un objet du système de fichiers. Deux chemins différents peuvent désigner le même fichier, et un chemin peut désigner un autre objet à la prochaine ouverture.

## Lecture et écriture

La page [Lecture des fichiers](/docs/domains/files/#reading-files) traite des lectures complètes binaires et UTF-8 ; [Entrées et sorties progressives](/docs/domains/files/#streaming-io) traite des transferts par étapes. Un [`ReadLimit`](/docs/reference/files/types/readlimit/) borne le contenu accepté, pas la mémoire totale du processus.

Pour éviter de charger entièrement un fichier en mémoire, utilisez des tampons fournis par l’appelant et traitez les transferts partiels. [Positionnement dans les fichiers](/docs/domains/files/#file-positioning) couvre les décalages et le mode d’ajout.

[Ouverture des fichiers](/docs/domains/files/#opening-files) compare les politiques d’accès et de disposition. [Écriture des fichiers](/docs/domains/files/#writing-files) distingue la création exclusive du remplacement et explique les effets partiels.

## Opérations sur le système de fichiers

La page [Métadonnées](/docs/domains/files/#metadata) couvre l’existence, le type, la taille et la date de modification. Une vérification d’existence ne réserve jamais l’objet pour une opération ultérieure.

[Répertoires](/docs/domains/files/#directories) couvre la création et le parcours non récursif. L’ordre des entrées n’est pas spécifié et le répertoire peut changer pendant le parcours.

[Copie et renommage](/docs/domains/files/#copying-and-renaming) ainsi que [Suppression](/docs/domains/files/#removing) expliquent les politiques de destination, les frontières entre systèmes de fichiers et les effets partiels d’un échec.

## Erreurs et effets de bord

Les opérations susceptibles d’échouer normalement renvoient un [`vix::Result`](/docs/reference/standard/types/result/). Les [identités d’erreur Files](/docs/reference/files/errors/) distinguent les chemins absents, les refus d’accès et les limites sans comparer le texte des messages. La [gestion des erreurs](/docs/domains/files/#error-handling) traite de la récupération et de la propagation.

Une violation de contrat est différente d’un échec opérationnel. Lire depuis un `File` fermé, par exemple, termine le processus. Un échec d’allocation soumis à la politique d’allocation du Standard n’est pas non plus une erreur Files récupérable.

Les opérations sur les fichiers ne sont généralement pas transactionnelles. Un échec d’écriture, de copie, de création de répertoire ou de suppression récursive peut laisser des modifications dans le système de fichiers. La réussite d’une écriture de haut niveau ne signifie pas que les données sont enregistrées durablement. `File::flush()` demande une synchronisation native, mais Files ne fournit aucun protocole de récupération après incident.

## Plateformes prises en charge et limites actuelles

Files possède des fournisseurs natifs pour Linux, macOS et Windows. Le fournisseur POSIX est aussi configuré pour Android (ARM64 et x86-64, API 21 ou ultérieure) et WASI Preview 2 (`wasm32-wasip2`). Sous WASI, l’accès au système de fichiers dépend des capacités accordées par l’hôte. La syntaxe des chemins, les permissions, les limites du système de fichiers et certaines sémantiques d’opération varient selon la plateforme.

Files ne fournit ni entrées et sorties asynchrones, ni annulation, ni échéances, ni verrouillage de fichiers, ni mises à jour transactionnelles, ni isolation du système de fichiers. La manipulation lexicale des chemins ne doit pas servir de mécanisme d’autorisation.

La copie et la suppression exigent toujours que l’application tienne compte des changements de chemin concurrents, des suppressions partielles et de la durabilité. [Garanties et limites](/docs/domains/files/#guarantees-and-limitations) précise le périmètre actuel ; l’[historique des versions](/releases/) conserve les corrections propres à chaque version.

## Pour aller plus loin

Commencez par [Premiers pas](/docs/domains/files/#getting-started) pour écrire et lire un fichier. Les pages [Chemins](/docs/domains/files/#paths), [Propriété des ressources](/docs/domains/files/#resource-ownership) et [Gestion des erreurs](/docs/domains/files/#error-handling) présentent les concepts communs au reste du Domaine.

Pour les applications sensibles à l’utilisation des ressources, consultez [Entrées et sorties progressives](/docs/domains/files/#streaming-io) et [Mémoire et performances](/docs/domains/files/#memory-and-performance). Consultez [Plateformes prises en charge](/docs/domains/files/#platform-support) avant de choisir une cible de déploiement, ainsi que la [référence de l’API](/docs/domains/files/api-reference/) pour les types et signatures publics.

## Documentation associée

- [Premiers pas](/docs/domains/files/#getting-started) présente un programme complet.
- [Référence de l’API Files](/docs/reference/files/) documente chaque identité publique.
