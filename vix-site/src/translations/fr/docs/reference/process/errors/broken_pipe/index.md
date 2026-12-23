# vix::process::errors::broken_pipe

**En-tête :** `<vix/process/Errors.hpp>` · **Domaine :** `vix.process` · **Code :** `10`

```cpp
inline constexpr auto broken_pipe = ErrorIdentity::define<"vix.process">(10);
```

L’écriture dans le tube d’entrée de l’enfant a échoué : l’extrémité réceptrice était fermée ou le système d’exploitation a refusé l’écriture. Des écritures antérieures ont pu être acceptées sans être consommées par l’enfant.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un code de diagnostic du Toolchain. L’`Error` associée peut contenir un code du système d’exploitation ou davantage de contexte. Comparez l’identité pour classer l’échec ; ne comparez pas le texte du message, qui peut varier.

## Traitement

Considérez le lecteur d’entrée de l’enfant comme fermé. Arrêtez les écritures, fermez l’extrémité du parent et observez l’issue de l’enfant si nécessaire. Une écriture antérieure réussie ne prouve pas que l’enfant a consommé tous les octets.

Cette identité classe une erreur du domaine Process. Un enfant peut aussi écrire son propre message d’erreur ou quitter avec un code non nul sans produire cette identité. Les détails de l’erreur native et la formulation exacte du message peuvent varier selon la plateforme.

## Exemple

Ici, `input` est un `ChildInput` transféré et `bytes` est une vue d’octets encore valide.

```cpp
auto written = input.write_some(bytes);
if (!written &&
    written.error().identity() == vix::process::errors::broken_pipe)
{
    // Stop writing and observe the child outcome.
}
```

## Code source

- [Errors.hpp : identité publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Errors.hpp#L269)
- [ProcessPosix.cpp : comportement POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp : comportement Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Dépannage](/docs/domains/process/troubleshooting/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
