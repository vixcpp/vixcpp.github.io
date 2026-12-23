# Identités d’erreur Process

Ces 20 identités publiques classent les échecs du domaine `vix.process`. Un `vix::Result` en échec indique qu’une opération Process a échoué. Un programme externe lancé avec succès peut néanmoins quitter avec un code non nul sans produire l’une de ces erreurs. Un enfant peut également écrire un message de diagnostic dans son propre stderr ; ce texte est distinct d’une identité d’erreur Vix.

| Identité | Signification |
| --- | --- |
| [`executable_not_found`](/docs/reference/process/errors/executable_not_found/) | Aucun exécutable candidat n’a été trouvé, ou une recherche effectuée au lancement a indiqué son absence. |
| [`not_executable`](/docs/reference/process/errors/not_executable/) | Le fournisseur Windows a classé un candidat comme non exécutable ; POSIX peut classer différemment une erreur native similaire. |
| [`access_denied`](/docs/reference/process/errors/access_denied/) | Le système d’exploitation a refusé le lancement ou l’accès à une ressource nécessaire. |
| [`invalid_argument`](/docs/reference/process/errors/invalid_argument/) | Un nom, un chemin d’exécutable ou un argument de l’enfant a échoué à la validation publique ; Windows peut aussi refuser une ligne de commande qui dépasse sa limite. |
| [`invalid_environment`](/docs/reference/process/errors/invalid_environment/) | Un nom ou une valeur de variable d’environnement a échoué à la validation ou à la préparation native de l’environnement. |
| [`invalid_working_directory`](/docs/reference/process/errors/invalid_working_directory/) | Le répertoire de travail était vide ou indisponible au lancement. |
| [`invalid_stdio`](/docs/reference/process/errors/invalid_stdio/) | Un fichier ou un flux standard hérité configuré n’a pas pu être préparé. |
| [`stdio_not_piped`](/docs/reference/process/errors/stdio_not_piped/) | Une méthode `take_*` a été appelée pour un flux sans tube propre. |
| [`pipe_already_transferred`](/docs/reference/process/errors/pipe_already_transferred/) | Une extrémité de tube avait déjà été récupérée. |
| [`broken_pipe`](/docs/reference/process/errors/broken_pipe/) | L’enfant a fermé l’extrémité réceptrice ou le système d’exploitation a refusé une écriture dans le tube. |
| [`resource_exhausted`](/docs/reference/process/errors/resource_exhausted/) | La création d’un handle, descripteur, thread, processus ou autre ressource native a échoué. |
| [`spawn_failed`](/docs/reference/process/errors/spawn_failed/) | Le fournisseur n’a pas pu lancer l’enfant pour une raison non classée plus précisément. |
| [`wait_failed`](/docs/reference/process/errors/wait_failed/) | L’observation native de la terminaison a échoué. |
| [`observation_lost`](/docs/reference/process/errors/observation_lost/) | Le fournisseur POSIX a perdu l’observation fiable de l’état de l’enfant. |
| [`wait_timed_out`](/docs/reference/process/errors/wait_timed_out/) | Une échéance d’attente a expiré ; l’enfant peut encore s’exécuter. |
| [`termination_failed`](/docs/reference/process/errors/termination_failed/) | Le système d’exploitation a refusé une demande de terminaison forcée. |
| [`already_exited`](/docs/reference/process/errors/already_exited/) | Une terminaison a été demandée alors que la sortie avait déjà été observée. |
| [`pipe_read_failed`](/docs/reference/process/errors/pipe_read_failed/) | Une lecture native dans un tube a échoué. |
| [`close_failed`](/docs/reference/process/errors/close_failed/) | La fermeture explicite d’une extrémité a échoué. |
| [`unsupported_capability`](/docs/reference/process/errors/unsupported_capability/) | Le fournisseur hôte n’implémente pas la création native d’enfants, comme sur WASI Preview 2. |

## Exemple

Dans ce fragment, `spec` est un `ProcessSpec` configuré. Un exécutable absent entraîne un échec de lancement ; aucun `Process` propriétaire n’est donc retourné :

```cpp
auto started = vix::process::spawn(spec);

if (!started &&
    started.error().identity() == vix::process::errors::executable_not_found)
{
    // Check the selected path or the effective child PATH.
}
```

Vérifiez le `Result` avant d’accéder à son erreur. Examinez séparément l’[`ExitStatus`](/docs/reference/process/types/exitstatus/) d’un enfant lancé avec succès.

## Code source

- [Errors.hpp : déclaration publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Errors.hpp)
- [Fournisseur POSIX : Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows : handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)
- [Fournisseur WASI : lancement non pris en charge](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWasiUnsupported.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Dépannage](/docs/domains/process/troubleshooting/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
