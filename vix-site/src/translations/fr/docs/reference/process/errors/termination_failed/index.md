# vix::process::errors::termination_failed

**En-tête :** `<vix/process/Errors.hpp>` · **Domaine :** `vix.process` · **Code :** `16`

```cpp
inline constexpr auto termination_failed = ErrorIdentity::define<"vix.process">(16);
```

Le système d’exploitation a refusé ou échoué à satisfaire une demande de [`Process::terminate()`](/docs/reference/process/types/process/) visant à forcer la terminaison d’un enfant géré. L’appel ne retourne pas d’`ExitStatus` ; même une demande réussie doit être suivie d’une attente pour confirmer l’état final de l’enfant. Une demande échouée ne permet pas de déterminer si l’enfant a quitté entre-temps.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un code de diagnostic du Toolchain. L’`Error` associée peut contenir un code du système d’exploitation ou davantage de contexte. Comparez l’identité pour classer l’échec ; ne comparez pas le texte du message, qui peut varier.

## Traitement

Examinez l’erreur native associée et conservez le handle jusqu’à ce que l’état de l’enfant soit connu. L’échec d’une demande de terminaison ne prouve ni que l’enfant s’exécute encore ni qu’il a quitté.

Cette identité classe une erreur du domaine Process. Un enfant peut aussi écrire son propre message d’erreur ou quitter avec un code non nul sans produire cette identité. Les détails de l’erreur native et la formulation exacte du message peuvent varier selon la plateforme.

## Exemple

```cpp
auto requested = process.terminate();
if (!requested)
{
    if (requested.error().identity() == vix::process::errors::termination_failed)
    {
        // Inspect the error and determine how to observe the child.
    }
}
```

Ici, `process` est un `vix::process::Process` valide. Le retour de `terminate()` ne confirme pas que toutes les ressources de l’enfant ont été libérées.

## Code source

- [Errors.hpp : déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Errors.hpp#L399)
- [Fournisseur POSIX : Linux, macOS et Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows : handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Dépannage](/docs/domains/process/troubleshooting/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
