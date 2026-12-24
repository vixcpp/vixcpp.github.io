# Process

Le domaine Process lance et gère des programmes enfants natifs. Il distingue la sélection de l’exécutable, la configuration du lancement, le handle d’un enfant en cours d’exécution, les extrémités de tubes et l’état final. Un processus possède son propre espace d’adressage et sa propre durée de vie dans le système d’exploitation ; il ne s’agit ni d’un appel de fonction C++ ni d’une tâche Vix Concurrency. L’enfant peut être écrit dans n’importe quel langage exécutable par l’hôte.

Dans Vix 3.0.2, incluez `<vix/process/ProcessDomain.hpp>` et utilisez l’espace de noms `vix::process`. Process utilise le [Standard](/docs/standard/) pour les résultats, les erreurs et les attentes soumises à des contraintes, et [Files](/docs/domains/files/) pour les chemins et les flux associés à des fichiers. Le composant SDK `Process` dépend directement de Standard et Files ; il ne nécessite pas de ressource d’exécution Concurrency. Sélectionnez-le dans [`vix.toml`](/docs/toolchain/manifests/vix-toml/#field-targets-sdk) pour un projet natif.

## Frontière avec le système d’exploitation

Un exécutable est un fichier que l’hôte peut lancer ; un processus est une exécution de ce programme avec une identité, un espace d’adressage, un environnement et un répertoire de travail attribués par le système d’exploitation. L’enfant peut recevoir du parent des valeurs d’arguments et des handles de flux standard, mais il ne partage pas les objets C++ du parent et n’observe pas automatiquement les modifications ultérieures de son environnement. Il peut se terminer avant que le parent s’exécute à nouveau. L’objet `Process` de Vix est le handle qui permet au parent d’observer et de contrôler un enfant ; sa destruction est distincte de la sortie de l’enfant.

L’entrée, la sortie et l’erreur standard sont des flux d’octets fondés sur des descripteurs ou des handles propres à la plateforme. Un tube relie une extrémité du parent à un flux de l’enfant, avec un tampon de capacité finie. Un état de sortie décrit la terminaison du programme enfant. Une erreur `Result` provenant de `spawn()` ou `wait()` décrit, au contraire, un échec de l’opération de lancement ou d’observation du parent. L’enfant s’exécute avec les permissions que lui accorde l’hôte ; Process n’installe pas de bac à sable.

## Cycle de vie

```text
Executable + ProcessSpec
          | spawn()
          v
    Process + optional pipe endpoints
          | wait() / wait(WaitOptions) / terminate()
          v
    ExitStatus or operation failure
          | destruction / endpoint close
          v
    parent resources released; child lifetime depends on its own state
```

[`Executable`](/docs/reference/process/types/executable/) sélectionne un chemin ou un nom recherché dans `PATH`. [`ProcessSpec`](/docs/reference/process/types/processspec/) possède les arguments, un [`Environment`](/docs/reference/process/types/environment/), le choix du répertoire de travail et les politiques de flux standard. [`spawn()`](/docs/reference/process/functions/spawn/) lance un enfant et retourne un [`Process`](/docs/reference/process/types/process/) propriétaire ou une erreur. Un lancement réussi est distinct de la réussite ultérieure de l’enfant. [`ExitStatus`](/docs/reference/process/types/exitstatus/) décrit une terminaison observée ; un code de sortie non nul de l’enfant est un état observé, pas un échec de `wait()`.

Le parent et l’enfant disposent d’environnements et de répertoires de travail séparés. Un tube transporte des octets entre eux, mais la lecture, l’écriture et l’attente peuvent bloquer. Détruire l’objet `Process` ne termine pas l’enfant. Le parent doit décider quand fermer les tubes, attendre ou demander une terminaison forcée.

<a id="contract-categories"></a>
## Périmètre et limites

Process lance directement un enfant avec des arguments séparés. Il peut configurer son environnement, son répertoire de travail et ses flux standard, transférer les extrémités des tubes, observer la terminaison et demander une terminaison forcée. Il n’analyse pas les commandes d’un shell et ne collecte pas automatiquement toute la sortie. La page [Garanties et limites](/docs/domains/process/#guarantees-and-limitations) précise cette frontière, notamment pour les opérations bloquantes, les échéances d’attente et la gestion des arbres de processus.

Le parent sélectionne des exécutables fiables, limite le nombre d’enfants et le volume de données conservées, ferme les extrémités de tubes inutilisées et attend lorsqu’une terminaison confirmée est nécessaire. Une échéance ou un jeton d’annulation peut arrêter une attente ; aucun des deux n’arrête l’enfant. Les plateformes et les différences natives sont décrites dans [Plateformes et sécurité](/docs/domains/process/#platform-security).

## Relation avec le C++ ordinaire

Process lance un exécutable externe ; il ne lie pas une bibliothèque à l’espace d’adressage de l’appelant. L’enfant peut être écrit en C++, C, Rust, Go, Python ou dans un autre langage si l’hôte peut le lancer avec l’exécutable et les dépendances d’exécution sélectionnés. Pour du travail dans le même processus, un appel de fonction ordinaire, une cible de bibliothèque ou un thread C++ constituent d’autres choix, avec d’autres frontières de propriété et d’échec.

| Choix | Situation adaptée |
| --- | --- |
| Appel de fonction ou bibliothèque liée | Le travail peut partager les objets C++ et les conditions d’échec de l’appelant. |
| `std::thread` ou [Domaine Concurrency](/docs/domains/concurrency/) | Le travail doit s’exécuter dans ce processus et partager son espace d’adressage avec une synchronisation explicite. |
| Process | Un exécutable, un espace d’adressage, un environnement ou un cycle de vie système distinct est nécessaire. |
| Processus shell explicite | L’application a délibérément besoin de la syntaxe du shell et prend en charge la citation et la confiance. |

L’API publique utilise [`files::Path`](/docs/reference/files/types/path/) pour les chemins, [`files::File`](/docs/reference/files/types/file/) pour les flux associés à des fichiers, `std::span<std::byte>` pour les tampons des tubes et les résultats, erreurs, jetons d’annulation et échéances de Vix Standard pour les issues des opérations. Un `std::thread` C++ peut vider indépendamment un tube pendant que l’appelant gère un autre flux, mais l’application doit coordonner les durées de vie des tampons et des extrémités. Aucune méthode Process ne soumet de travail au [domaine Concurrency](/docs/domains/concurrency/) ni ne transforme un appel synchrone sur un tube en opération asynchrone.

## Comprendre le modèle

- [Premiers pas](/docs/domains/process/#getting-started) lance un enfant et observe sa sortie.
- [Exécutables et arguments](/docs/domains/process/#executables-and-arguments) distingue l’exécution directe de la syntaxe du shell et explique la recherche.
- [Environnement et répertoire de travail](/docs/domains/process/#environment-and-directory) montre une configuration contrôlée de l’enfant.
- [Flux standard et tubes](/docs/domains/process/#streams-and-pipes) présente le transfert d’octets, la propriété, la fin de flux et les interblocages.
- [Attente et issues](/docs/domains/process/#waiting-and-outcomes) distingue l’état du processus des erreurs d’opération de Process.
- [Annulation et échéances](/docs/domains/process/#cancellation-and-deadlines) explique pourquoi arrêter une attente laisse l’enfant en cours d’exécution.
- [Terminaison et nettoyage](/docs/domains/process/#termination-and-cleanup) traite de la terminaison forcée, de la collecte et de la libération des ressources.
- [Propriété et sûreté entre threads](/docs/domains/process/#ownership-and-thread-safety) donne les règles propres à chaque objet.
- [Plateformes et sécurité](/docs/domains/process/#platform-security) décrit les différences entre systèmes d’exploitation et les frontières de confiance.
- [Garanties et limites](/docs/domains/process/#guarantees-and-limitations) rassemble les frontières des contrats Process.
- [Dépannage](/docs/domains/process/#troubleshooting) associe les échecs courants aux corrections.
- [Référence API](/docs/domains/process/api-reference/) répertorie chaque déclaration publique et identité d’erreur.

## Code source

- [Process.hpp : handle du processus, attente, terminaison et transfert des tubes](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Process.hpp)
- [ProcessPosix.cpp : fournisseur Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp : fournisseur Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Documentation associée

- [Présentation de Process](/docs/domains/process/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
- [Domaine Files](/docs/domains/files/)
- [Plateformes prises en charge](/docs/domains/process/#platform-security)
