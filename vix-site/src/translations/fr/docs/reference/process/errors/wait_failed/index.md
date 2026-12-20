# vix::process::errors::wait_failed

**En-tête :** `<vix/process/Errors.hpp>` · **Domaine :** `vix.process` · **Code :** `13`

```cpp
inline constexpr auto wait_failed = ErrorIdentity::define<"vix.process">(13);
```

Le système d’exploitation n’a pas pu achever l’attente d’un enfant ou obtenir son état de sortie. Il s’agit d’un échec de l’opération, distinct d’un code de sortie non nul observé avec succès. `Process::wait()` retourne un `Result` en échec ; la surcharge avec options rapporte un `Completion` en échec.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un code de diagnostic du Toolchain. L’`Error` associée peut contenir un code du système d’exploitation ou davantage de contexte. Comparez l’identité pour classer l’échec ; ne comparez pas le texte du message, qui peut varier.

## Traitement

Conservez le handle `Process` pendant l’examen de l’erreur native d’observation. Ne supposez pas que l’enfant s’est arrêté : une attente échouée n’est pas un `ExitStatus`.

Cette identité classe une erreur du domaine Process. Un enfant peut aussi écrire son propre message d’erreur ou quitter avec un code non nul sans produire cette identité. Les détails de l’erreur native et la formulation exacte du message peuvent varier selon la plateforme.

## Exemple

```cpp
auto status = process.wait();
if (!status)
{
    if (status.error().identity() == vix::process::errors::wait_failed)
    {
        // The child's final status was not observed.
    }
}
```

Ici, `process` est un `vix::process::Process` valide. Conservez sa propriété pendant que vous déterminez si une autre observation est possible.

## Code source

- [Errors.hpp : déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Errors.hpp#L330)
- [Fournisseur POSIX : Linux, macOS et Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows : handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Dépannage](/docs/domains/process/troubleshooting/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
