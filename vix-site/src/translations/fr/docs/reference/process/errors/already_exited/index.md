# vix::process::errors::already_exited

**En-tête :** `<vix/process/Errors.hpp>` · **Domaine :** `vix.process` · **Code :** `17`

```cpp
inline constexpr auto already_exited = ErrorIdentity::define<"vix.process">(17);
```

Lors d’une demande de terminaison, le processus enfant géré avait déjà quitté. La demande de terminaison n’a pas réussi et n’efface pas un état déjà observé.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un code de diagnostic du Toolchain. L’`Error` associée peut contenir un code du système d’exploitation ou davantage de contexte. Comparez l’identité pour classer l’échec ; ne comparez pas le texte du message, qui peut varier.

## Traitement

L’état du processus avait déjà été observé avant l’appel à `terminate()`. Consultez le résultat de `wait()` conservé pour connaître l’issue ; aucune autre terminaison n’est nécessaire pour cet enfant.

Cette identité classe une erreur du domaine Process. Un enfant peut aussi écrire son propre message d’erreur ou quitter avec un code non nul sans produire cette identité. Les détails de l’erreur native et la formulation exacte du message peuvent varier selon la plateforme.

## Exemple

Ici, `child` est un `Process` géré. `terminate()` ne collecte ni ne remplace son état de sortie.

```cpp
auto stopped = child.terminate();
if (!stopped &&
    stopped.error().identity() == vix::process::errors::already_exited)
{
    // Inspect the child outcome through wait().
}
```

## Code source

- [Errors.hpp : identité publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Errors.hpp#L416)
- [ProcessPosix.cpp : comportement POSIX](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp : comportement Windows](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Dépannage](/docs/domains/process/troubleshooting/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
