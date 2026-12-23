# vix::process::errors::stdio_not_piped

**En-tête :** `<vix/process/Errors.hpp>` · **Domaine :** `vix.process` · **Code :** `8`

```cpp
inline constexpr auto stdio_not_piped = ErrorIdentity::define<"vix.process">(8);
```

`Process::take_stdin()`, `take_stdout()` ou `take_stderr()` a été appelé pour un flux sans tube propre. Les flux hérités, nuls ou associés à un fichier n’ont aucune extrémité de tube à transférer au parent. La fusion de stderr dans stdout ne crée pas de tube stderr distinct.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un code de diagnostic du Toolchain. L’`Error` associée peut contenir un code du système d’exploitation ou davantage de contexte. Comparez l’identité pour classer l’échec ; ne comparez pas le texte du message, qui peut varier.

## Traitement

N’appelez `take_stdin()`, `take_stdout()` ou `take_stderr()` qu’après avoir sélectionné la politique `pipe()` pour le flux concerné. Fusionner stderr dans stdout ne crée pas de tube stderr distinct.

Cette identité classe une erreur du domaine Process. Un enfant peut aussi écrire son propre message d’erreur ou quitter avec un code non nul sans produire cette identité. Les détails de l’erreur native et la formulation exacte du message peuvent varier selon la plateforme.

## Exemple

```cpp
auto errors = process.take_stderr();
if (!errors)
{
    if (errors.error().identity() == vix::process::errors::stdio_not_piped)
    {
        // No separate stderr endpoint was configured.
    }
}
```

Ici, `process` est un `vix::process::Process` valide. Configurez `StandardError::pipe()` avant le lancement si le parent doit lire stderr séparément.

## Code source

- [Errors.hpp : déclaration publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Errors.hpp#L226)
- [Fournisseur POSIX : Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows : handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Dépannage](/docs/domains/process/troubleshooting/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
