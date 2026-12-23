# vix::process::errors::close_failed

**En-tête :** `<vix/process/Errors.hpp>` · **Domaine :** `vix.process` · **Code :** `19`

```cpp
inline constexpr auto close_failed = ErrorIdentity::define<"vix.process">(19);
```

La fermeture explicite d’une extrémité de tube du parent a échoué dans la couche native. L’extrémité conserve l’erreur ; un appel ultérieur à `close()` rapporte cette erreur sans répéter la fermeture native.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un code de diagnostic du Toolchain. L’`Error` associée peut contenir un code du système d’exploitation ou davantage de contexte. Comparez l’identité pour classer l’échec ; ne comparez pas le texte du message, qui peut varier.

## Traitement

La fermeture explicite de l’extrémité a échoué. L’erreur reste attachée à l’extrémité pour un prochain appel à `close()` ; ce résultat ne garantit ni la fin de fichier ni la libération de la ressource.

Cette identité classe une erreur du domaine Process. Un enfant peut aussi écrire son propre message d’erreur ou quitter avec un code non nul sans produire cette identité. Les détails de l’erreur native et la formulation exacte du message peuvent varier selon la plateforme.

## Exemple

Ici, `input` est une extrémité `ChildInput` à laquelle l’appelant accède exclusivement pendant la fermeture.

```cpp
auto closed = input.close();
if (!closed &&
    closed.error().identity() == vix::process::errors::close_failed)
{
    // Preserve the close error for diagnostics.
}
```

## Code source

- [Errors.hpp : identité publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Errors.hpp#L458)
- [ProcessPosix.cpp : comportement POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp : comportement Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Dépannage](/docs/domains/process/troubleshooting/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
