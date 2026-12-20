# vix::process::errors::wait_timed_out

**En-tête :** `<vix/process/Errors.hpp>` · **Domaine :** `vix.process` · **Code :** `15`

```cpp
inline constexpr auto wait_timed_out = ErrorIdentity::define<"vix.process">(15);
```

L’échéance fournie par `WaitOptions` a été atteinte avant l’observation de la terminaison de l’enfant. `Process::wait(WaitOptions)` rapporte un achèvement `Failure` portant cette identité, et non un achèvement `Cancelled` ou un `ExitStatus`. L’enfant peut encore s’exécuter ; l’échéance d’attente ne le termine pas.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un code de diagnostic du Toolchain. L’`Error` associée peut contenir un code du système d’exploitation ou davantage de contexte. Comparez l’identité pour classer l’échec ; ne comparez pas le texte du message, qui peut varier.

## Traitement

Cette échéance a seulement interrompu l’attente. L’enfant peut poursuivre son exécution. Attendez à nouveau avec une échéance adaptée, ou demandez explicitement sa terminaison puis confirmez sa sortie.

Cette identité classe une erreur du domaine Process. Un enfant peut aussi écrire son propre message d’erreur ou quitter avec un code non nul sans produire cette identité. Les détails de l’erreur native et la formulation exacte du message peuvent varier selon la plateforme.

## Exemple

```cpp
auto completion = process.wait(vix::process::WaitOptions{
    {},
    vix::Deadline::after(vix::Duration::milliseconds(1000))
});
if (completion.status() == vix::CompletionStatus::Failure &&
    completion.error().identity() == vix::process::errors::wait_timed_out)
{
    // The wait ended. Decide separately what to do with the child.
}
```

Ici, `process` est un `vix::process::Process` valide. Une attente ultérieure peut encore obtenir son état final. Si l’expiration de l’échéance coïncide avec la sortie, elle ne prouve pas que l’enfant était encore en cours d’exécution lorsque l’appelant a examiné l’achèvement.

## Code source

- [Errors.hpp : déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Errors.hpp#L376)
- [Fournisseur POSIX : Linux, macOS et Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows : handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Dépannage](/docs/domains/process/troubleshooting/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
