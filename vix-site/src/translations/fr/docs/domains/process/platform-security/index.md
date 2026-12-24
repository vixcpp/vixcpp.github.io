## Plateformes prises en charge et sécurité {#platform-security}

Process permet le lancement natif sous Linux, macOS, Windows et Android ARM64/x86-64 à partir du niveau d’API 21. Sous WASI Preview 2, l’API se compile, mais `spawn()` retourne [`unsupported_capability`](/docs/reference/process/errors/unsupported_capability/) : la cible ne permet pas la création de processus enfants natifs. Les autres cibles ne sont pas sélectionnées par la construction du Domaine. Les exemples du site ont été exécutés sous Linux x86-64 ; les comportements propres aux autres plateformes doivent être vérifiés dans leur environnement.

### Disponibilité selon la cible {#platform-security--availability-by-target}

| Cible | API et fournisseur | Lancement d’un enfant | Validation pendant ce travail documentaire |
| --- | --- | --- | --- |
| Linux x86-64 | Fournisseur POSIX natif | Disponible selon les permissions et ressources de l’hôte. | Exemples compilés et exécutés avec Vix 3.0.2. |
| macOS | Fournisseur POSIX natif | Disponible selon les permissions et ressources de l’hôte. | Fournisseur et en-têtes publics vérifiés ; exemples non exécutés ici. |
| Windows | Fournisseur Windows natif | Disponible selon les permissions et ressources de l’hôte. | Fournisseur et en-têtes publics vérifiés ; exemples non exécutés ici. |
| Android ARM64/x86-64, API 21+ | Fournisseur POSIX natif | Dépend des permissions et des exécutables disponibles sur l’appareil. | Fournisseur et configuration de construction vérifiés ; aucune exécution sur appareil ici. |
| WASI Preview 2 | API publique et fournisseur sans lancement | [`spawn()`](/docs/reference/process/functions/spawn/) retourne [`unsupported_capability`](/docs/reference/process/errors/unsupported_capability/). | Fournisseur et configuration vérifiés ; aucun lancement de processus hôte annoncé. |

| Domaine | Fournisseur POSIX Linux/Android | Fournisseur macOS | Fournisseur Windows |
| --- | --- | --- | --- |
| Création | `fork` et `execve`, avec un tube de signalement des échecs avant l’exécution. | Les SDK modernes pris en charge peuvent utiliser `posix_spawn` avec des actions explicites sur les fichiers ; un repli par `fork` existe. | `CreateProcessW` avec ligne de commande et bloc d’environnement UTF-16. |
| Arguments | Chaînes `argv` distinctes transmises à `execve`. | Chaînes `argv` distinctes transmises au lancement POSIX. | Vix place les arguments entre guillemets selon la convention d’analyse de la bibliothèque d’exécution C Microsoft ; un analyseur personnalisé dans l’enfant peut se comporter différemment. |
| Noms des variables d’environnement | Superpositions sensibles à la casse. | Superpositions sensibles à la casse. | Correspondance insensible à la casse et bloc Unicode ordonné. |
| Sortie après terminaison forcée | Terminaison par signal classée `abnormal` ; aucun code de sortie exposé. | Même classification. | Le fournisseur retourne un état `exited` avec le code de terminaison. |
| Handles hérités | Les tubes nouvellement créés sont fermés à l’exécution, mais des descripteurs du parent sans cette option peuvent parvenir à l’enfant. | Le `posix_spawn` moderne applique par défaut la fermeture à l’exécution ; le repli suit les indicateurs des descripteurs POSIX. | Une liste explicite de handles limite l’héritage aux handles créés ou sélectionnés par le fournisseur. |

### Frontière de confiance {#platform-security--trust-boundary}

Un enfant direct s’exécute avec les permissions et l’environnement que lui donne le système d’exploitation. Le domaine Process n’est ni un bac à sable, ni un courtier d’identifiants, ni un limiteur de ressources. Traitez la sélection de l’exécutable, `PATH`, le répertoire de travail, les variables héritées, les handles de fichiers et les arguments d’entrée comme des éléments sensibles pour la sécurité. Un candidat trouvé par `Executable::search_path` peut changer avant son lancement par le système d’exploitation ; choisissez un chemin absolu de confiance lorsque l’identité du programme compte. Ne transmettez pas de chaînes non fiables à un shell explicitement invoqué sans une politique de validation propre au shell.

### Limites de ressources {#platform-security--resource-limits}

Vix n’expose ni limites d’admission des processus, ni quotas de CPU ou de mémoire, ni groupes de processus, ni gestion des sessions, ni réduction des privilèges, ni nettoyage des descendants. Ces responsabilités appartiennent à l’application et au système d’exploitation. Un enfant peut produire une quantité illimitée de sortie si l’application ne borne pas ses lectures ou ne dirige pas cette sortie vers une destination contrôlée. La capacité finie d’un tube peut bloquer les deux côtés.

Les compilations sans exceptions conservent l’API Process, mais l’épuisement de mémoire lors d’une allocation suit la politique fatale de Standard. Le lancement natif, les entrées-sorties des tubes et l’attente peuvent consommer des handles, de la mémoire et du temps bloquant ; l’hôte fixe les limites réelles.

### Code source {#platform-security--source-code}

- [Process.hpp : handle du processus, attente, terminaison et transfert des tubes](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Process.hpp)
- [ProcessPosix.cpp : fournisseur Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp : fournisseur Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

### Documentation associée {#platform-security--related-documentation}

- [Présentation de Process](/docs/domains/process/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
- [Domaine Files](/docs/domains/files/)
- [Plateformes prises en charge](/docs/domains/process/#platform-security)
