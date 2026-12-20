# Plateformes prises en charge et sécurité

Le code source sélectionne des fournisseurs natifs pour Linux, macOS, Windows et Android ARM64/x86-64 à partir du niveau d’API 21. WASI Preview 2 dispose d’une implémentation factice compilable dont `spawn()` retourne [`unsupported_capability`](/docs/reference/process/errors/unsupported_capability/) ; elle ne lance aucun processus hôte. Les autres cibles sont rejetées par la configuration de compilation du domaine. Les exemples publics et les exécutions avec assainisseurs présentés ici ont été réalisés sur Linux x86-64. L’examen du code source ne constitue pas une qualification à l’exécution pour Windows, macOS, Android ou WASI.

| Domaine | Fournisseur POSIX Linux/Android | Fournisseur macOS | Fournisseur Windows |
| --- | --- | --- | --- |
| Création | `fork` et `execve`, avec un tube de signalement des échecs avant l’exécution. | Les SDK modernes pris en charge peuvent utiliser `posix_spawn` avec des actions explicites sur les fichiers ; un repli par `fork` existe. | `CreateProcessW` avec ligne de commande et bloc d’environnement UTF-16. |
| Arguments | Chaînes `argv` distinctes transmises à `execve`. | Chaînes `argv` distinctes transmises au lancement POSIX. | Vix place les arguments entre guillemets selon la convention d’analyse de la bibliothèque d’exécution C Microsoft ; un analyseur personnalisé dans l’enfant peut se comporter différemment. |
| Noms des variables d’environnement | Superpositions sensibles à la casse. | Superpositions sensibles à la casse. | Correspondance insensible à la casse et bloc Unicode ordonné. |
| Sortie après terminaison forcée | Terminaison par signal classée `abnormal` ; aucun code de sortie exposé. | Même classification. | Le fournisseur retourne un état `exited` avec le code de terminaison. |
| Handles hérités | Les tubes nouvellement créés sont fermés à l’exécution, mais des descripteurs du parent sans cette option peuvent parvenir à l’enfant. | Le `posix_spawn` moderne applique par défaut la fermeture à l’exécution ; le repli suit les indicateurs des descripteurs POSIX. | Une liste explicite de handles limite l’héritage aux handles créés ou sélectionnés par le fournisseur. |

Un enfant direct s’exécute avec les permissions et l’environnement que lui donne le système d’exploitation. Le domaine Process n’est ni un bac à sable, ni un courtier d’identifiants, ni un limiteur de ressources. Traitez la sélection de l’exécutable, `PATH`, le répertoire de travail, les variables héritées, les handles de fichiers et les arguments d’entrée comme des éléments sensibles pour la sécurité. Un candidat trouvé par `Executable::search_path` peut changer avant son lancement par le système d’exploitation ; choisissez un chemin absolu de confiance lorsque l’identité du programme compte. Ne transmettez pas de chaînes non fiables à un shell explicitement invoqué sans une politique de validation propre au shell.

Vix n’expose ni limites d’admission des processus, ni quotas de CPU ou de mémoire, ni groupes de processus, ni gestion des sessions, ni réduction des privilèges, ni nettoyage des descendants. Ces responsabilités appartiennent à l’application et au système d’exploitation. Un enfant peut produire une quantité illimitée de sortie si l’application ne borne pas ses lectures ou ne dirige pas cette sortie vers une destination contrôlée. La capacité finie d’un tube peut bloquer les deux côtés.

Les compilations sans exceptions conservent l’API Process, mais l’épuisement de mémoire lors d’une allocation suit la politique fatale de Standard. Les exemples complets de ce chapitre ont été exécutés sur Linux x86-64 ; le comportement sur les autres plateformes doit être validé dans leurs environnements respectifs.

## Code source

- [Process.hpp : handle du processus, attente, terminaison et transfert des tubes](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Process.hpp)
- [ProcessPosix.cpp : fournisseur Linux, macOS et Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp : fournisseur Windows](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)

## Documentation associée

- [Présentation de Process](/docs/domains/process/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
- [Domaine Files](/docs/domains/files/)
- [Plateformes prises en charge](/docs/domains/process/platform-security/)
