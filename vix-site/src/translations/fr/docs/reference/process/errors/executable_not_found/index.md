# vix::process::errors::executable_not_found

**En-tête :** `<vix/process/Errors.hpp>` · **Domaine :** `vix.process` · **Code :** `1`

```cpp
inline constexpr auto executable_not_found = ErrorIdentity::define<"vix.process">(1);
```

L’exécutable demandé n’a pas pu être résolu, ou une recherche effectuée lors du lancement a indiqué son absence. Une valeur `Executable` valide définit seulement la forme du nom ou du chemin demandé ; elle ne garantit pas qu’un programme exécutable existe.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un code de diagnostic du Toolchain. L’`Error` associée peut contenir un code du système d’exploitation ou davantage de contexte. Comparez l’identité pour classer l’échec ; ne comparez pas le texte du message, qui peut varier.

## Traitement

Vérifiez le chemin choisi ou le `PATH` effectif de l’enfant. Une construction réussie d’`Executable` valide la forme d’un nom ou d’un chemin, pas son existence. Pour une recherche par nom, examinez l’environnement enfant configuré dans `ProcessSpec`.

Cette identité classe une erreur du domaine Process. Un enfant peut aussi écrire son propre message d’erreur ou quitter avec un code non nul sans produire cette identité. Les détails de l’erreur native et la formulation exacte du message peuvent varier selon la plateforme.

## Exemple

Ici, `spec` est un `ProcessSpec` configuré. Aucun `Process` enfant n’est retourné en cas d’échec.

```cpp
auto started = vix::process::spawn(spec);
if (!started &&
    started.error().identity() == vix::process::errors::executable_not_found)
{
    // Check the requested path or effective child PATH.
}
```

## Code source

- [Errors.hpp : identité publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Errors.hpp#L85)
- [ProcessPosix.cpp : comportement POSIX](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp : comportement Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Dépannage](/docs/domains/process/troubleshooting/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
