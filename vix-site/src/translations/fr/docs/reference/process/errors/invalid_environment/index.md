# vix::process::errors::invalid_environment

**En-tête :** `<vix/process/Errors.hpp>` · **Domaine :** `vix.process` · **Code :** `5`

```cpp
inline constexpr auto invalid_environment = ErrorIdentity::define<"vix.process">(5);
```

Un nom ou une valeur de variable d’environnement a échoué à la validation ou n’a pas pu être converti pour la création native du processus. Le nom doit être non vide, en UTF-8 et sans `=` ni NUL. La valeur peut être vide, mais doit être en UTF-8 et sans NUL. Sous Windows, la conversion en UTF-16 peut aussi échouer.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un code de diagnostic du Toolchain. L’`Error` associée peut contenir un code du système d’exploitation ou davantage de contexte. Comparez l’identité pour classer l’échec ; ne comparez pas le texte du message, qui peut varier.

## Traitement

Utilisez un nom de variable UTF-8 non vide, sans `=` ni NUL, et une valeur UTF-8 sans NUL. Une valeur vide est autorisée ; un nom vide ne l’est pas.

Cette identité classe une erreur du domaine Process. Un enfant peut aussi écrire son propre message d’erreur ou quitter avec un code non nul sans produire cette identité. Les détails de l’erreur native et la formulation exacte du message peuvent varier selon la plateforme.

## Exemple

[`Environment::with()`](/docs/reference/process/types/environment/) retourne une nouvelle valeur d’environnement en cas de réussite ; l’original reste disponible :

```cpp
auto configured = environment.with(name, value);
if (!configured)
{
    if (configured.error().identity() == vix::process::errors::invalid_environment)
    {
        // Correct the supplied name or value before spawning.
    }
}
```

Ici, `environment` est un `vix::process::Environment`, et `name` et `value` sont des `std::string_view`. Une configuration valide ne garantit pas que la création ultérieure du processus réussira.

## Code source

- [Errors.hpp : déclaration publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Errors.hpp#L167)
- [Fournisseur POSIX : Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows : handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)
- [Fournisseur WASI : lancement non pris en charge](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWasiUnsupported.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Dépannage](/docs/domains/process/troubleshooting/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
