# Terminaison et nettoyage

[`Process::terminate()`](/docs/reference/process/types/process/#terminate) demande la terminaison forcée de **l’enfant géré**, pas d’un PID arbitraire. Sur Linux, macOS et Android, le fournisseur envoie `SIGKILL` ; sur Windows, il appelle `TerminateProcess` avec le code de sortie 1. La fonction retourne un `Result<void>` pour la demande, sans prouver que l’enfant a atteint un état final. Appelez `wait()` pour le confirmer. Un enfant dont la sortie a déjà été observée produit [`already_exited`](/docs/reference/process/errors/already_exited/) ; une concurrence avec la sortie ou une erreur du système d’exploitation peut donner un autre résultat. La terminaison forcée ne laisse pas à l’enfant la possibilité de procéder à son nettoyage ordinaire. Aucune API de signal gracieux, de terminaison de groupe de processus ou de l’arborescence des descendants n’est exposée. Un enfant qui lance d’autres processus peut les laisser en cours d’exécution.

La destruction de [`Process`](/docs/reference/process/types/process/) ferme les extrémités de tubes que le parent possède encore et libère l’état de contrôle du parent. Elle ne termine **pas** l’enfant et ne l’attend pas. Sur POSIX, l’enregistrement d’un enfant abandonné est confié à un thread de collecte actif pendant la durée de vie du processus ; celui-ci recueille ultérieurement son état de sortie. Ce mécanisme n’attend pas dans le destructeur et ne fournit aucun résultat à l’appelant. Sur Windows, la destruction ferme le handle d’observation du processus et l’enfant continue indépendamment. Les destructeurs de `ChildInput` et `ChildOutput` ferment leurs extrémités possédées sans signaler les erreurs de fermeture ; utilisez `close()` explicitement si ces erreurs comptent.

```text
child running  -> child exits -> status observed/reaped -> parent handle released
       |                |
       +-- Process object may already have been destroyed
```

Un enfant en cours d’exécution, un enfant terminé, un état recueilli et un handle C++ détruit sont des états différents. Sur POSIX, la collecte empêche qu’un enfant géré abandonné reste indéfiniment zombie tant que le processus parent est en vie, sous réserve que le thread de collecte progresse. Un enfant peut devenir orphelin si son processus parent se termine lui-même ; Vix ne gère pas cette hiérarchie. Le système d’exploitation peut réutiliser les identifiants de processus : [`ProcessId`](/docs/reference/process/types/processid/) est donc une identité d’observation Vix, pas une autorité native durable.

Un échec de `spawn()` nettoie les tubes préparés et les ressources natives de lancement selon l’implémentation, mais un échec après la création peut encore nécessiter un nettoyage de l’enfant propre au fournisseur. Ne traitez pas `spawn()` comme une transaction couvrant les effets du programme externe. Pour arrêter l’application de manière contrôlée, cessez de lancer de nouveaux enfants, fermez ou videz les extrémités de communication, ne demandez la terminaison que si la politique l’exige et attendez chaque enfant dont la sortie confirmée compte.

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
