# Attente et issues

[`Process::wait()`](/docs/reference/process/types/process/#wait) bloque l’appelant jusqu’à la terminaison de l’enfant ou l’échec de son observation, puis retourne un `Result<ExitStatus>`. La fonction n’utilise pas de ressource Concurrency, ne suspend pas de coroutine et ne consomme ni stdout ni stderr. Le fournisseur met en cache un état observé : les attentes répétées retournent cet état. Plusieurs appelants peuvent attendre sur le même enregistrement d’observation d’un `Process` valide ; le fournisseur synchronise la collecte de l’état. Déplacer ou détruire l’objet C++ `Process` pendant qu’un autre thread appelle une méthode sur cet objet constitue une autre course non sûre.

[`wait(WaitOptions)`](/docs/reference/process/types/process/#wait-options) retourne un [`Completion<ExitStatus>`](/docs/reference/standard/types/completion/) final. La réussite contient un état observé ; `Cancelled` signifie que l’attente s’est arrêtée parce que son jeton a été sollicité ; `Failure` peut contenir `wait_timed_out` ou une erreur d’observation. À chaque itération, l’implémentation vérifie la terminaison de l’enfant avant l’annulation et l’échéance. Un enfant dont la sortie est observée en premier produit une réussite, même si une annulation ou une expiration a été demandée. Si la demande est observée en premier, une attente ordinaire ultérieure peut encore récupérer l’état final de l’enfant. Cette opération bloque le thread appelant pendant l’interrogation répétée ; elle ne constitue pas une exécution asynchrone.

[`ExitStatus`](/docs/reference/process/types/exitstatus/) contient un [`ExitKind`](/docs/reference/process/enums/exitkind/) `exited` ou `abnormal`, un `exit_code()` facultatif sur 32 bits et `succeeded()`, qui exige une sortie normale avec le code zéro. Sur POSIX, la terminaison par signal est classée `abnormal` sans code. Sur Windows, `GetExitCodeProcess` fournit un code même après `TerminateProcess` ; le fournisseur classe alors l’issue comme `exited`. Ne déduisez pas de cette valeur un numéro de signal POSIX ou une raison portable de terminaison. Un code de sortie non nul relève du contrat du programme enfant ; il ne signifie pas que Vix a échoué à le lancer ou à l’attendre.

Trois vérifications répondent à des questions différentes :

| Vérification | Ce qu’elle établit |
| --- | --- |
| `spawn(spec)` retourne un `Process` | Le lancement natif a réussi selon le fournisseur. Cela n’établit pas que le code de l’utilisateur s’exécutera jusqu’au bout. |
| `wait()` retourne un `ExitStatus` | Vix a observé la terminaison du processus et mis un état en cache. |
| `status.succeeded()` | L’enfant a signalé une sortie normale avec le code zéro selon cette API. |

Un enfant peut se terminer avant que le parent reçoive l’objet `Process`. Le handle reste valide pour observer son état. Attendre la sortie du processus ne signifie pas que le parent a lu tous les octets des tubes ; le lecteur doit encore les consommer jusqu’à la fin de flux ou fermer son extrémité.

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
