# vix::process::errors::pipe_already_transferred

**En-tête :** `<vix/process/Errors.hpp>` · **Domaine :** `vix.process` · **Code :** `9`

```cpp
inline constexpr auto pipe_already_transferred = ErrorIdentity::define<"vix.process">(9);
```

Une extrémité de tube appartenant au parent a déjà été transférée depuis [`Process`](/docs/reference/process/types/process/) par `take_stdin()`, `take_stdout()` ou `take_stderr()`. Un second appel pour le même flux retourne cette identité. Elle diffère de [`stdio_not_piped`](/docs/reference/process/errors/stdio_not_piped/), qui indique qu’aucun tube n’a été configuré pour ce flux.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un code de diagnostic du Toolchain. L’`Error` associée peut contenir un code du système d’exploitation ou davantage de contexte. Comparez l’identité pour classer l’échec ; ne comparez pas le texte du message, qui peut varier.

## Traitement

Conservez le `ChildInput` ou le `ChildOutput` retourné par le premier appel réussi à `take_*()`. Une même extrémité ne peut pas être récupérée deux fois.

Cette identité classe une erreur du domaine Process. Un enfant peut aussi écrire son propre message d’erreur ou quitter avec un code non nul sans produire cette identité. Les détails de l’erreur native et la formulation exacte du message peuvent varier selon la plateforme.

## Exemple

```cpp
auto output = process.take_stdout();
if (!output)
{
    if (output.error().identity() == vix::process::errors::pipe_already_transferred)
    {
        // Continue using the ChildOutput obtained by the first call.
    }
}
```

Ici, `process` est un `vix::process::Process` dont stdout a été configuré comme tube. Après le transfert, le `ChildOutput` retourné possède l’extrémité indépendamment du handle du processus.

## Code source

- [Errors.hpp : déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Errors.hpp#L248)
- [Fournisseur POSIX : Linux, macOS et Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows : handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Dépannage](/docs/domains/process/troubleshooting/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
