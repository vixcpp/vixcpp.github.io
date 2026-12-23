# vix::process::errors::observation_lost

**En-tête :** `<vix/process/Errors.hpp>` · **Domaine :** `vix.process` · **Code :** `14`

```cpp
inline constexpr auto observation_lost = ErrorIdentity::define<"vix.process">(14);
```

Le fournisseur POSIX ne peut plus observer de façon fiable l’état de l’enfant. Son mécanisme de collecte enregistre cette condition lorsque l’attente native indique que l’enfant n’est plus disponible pour l’observation. Le processus peut avoir quitté, mais ce handle ne permet pas d’établir son [`ExitStatus`](/docs/reference/process/types/exitstatus/) final. Le fournisseur Windows ne produit actuellement pas cette identité.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un code de diagnostic du Toolchain. L’`Error` associée peut contenir un code du système d’exploitation ou davantage de contexte. Comparez l’identité pour classer l’échec ; ne comparez pas le texte du message, qui peut varier.

## Traitement

Sous POSIX, évitez de collecter séparément un enfant dont Vix est propriétaire, par exemple avec un autre appel à `waitpid`. Une fois l’observation perdue, ce handle ne peut plus garantir un état final fiable.

Cette identité classe une erreur du domaine Process. Un enfant peut aussi écrire son propre message d’erreur ou quitter avec un code non nul sans produire cette identité. Les détails de l’erreur native et la formulation exacte du message peuvent varier selon la plateforme.

## Exemple

```cpp
auto status = process.wait();
if (!status)
{
    if (status.error().identity() == vix::process::errors::observation_lost)
    {
        // Do not infer the child's exit code from this handle.
    }
}
```

Ici, `process` est un `vix::process::Process` encore valide. N’utilisez pas son identifiant numérique pour agir sur un processus dont l’observation a été perdue ; les identifiants peuvent être réutilisés.

## Code source

- [Errors.hpp : déclaration publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Errors.hpp#L350)
- [Fournisseur POSIX : Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Dépannage](/docs/domains/process/troubleshooting/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
