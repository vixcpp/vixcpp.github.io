# vix::process::errors::invalid_working_directory

**En-tête :** `<vix/process/Errors.hpp>` · **Domaine :** `vix.process` · **Code :** `6`

```cpp
inline constexpr auto invalid_working_directory = ErrorIdentity::define<"vix.process">(6);
```

Le répertoire de travail configuré est vide ou inutilisable par l’enfant. Un chemin vide est rejeté par [`ProcessSpec::set_working_directory()`](/docs/reference/process/types/processspec/) ; son existence et son accessibilité peuvent encore faire échouer `spawn()`. Aucune de ces opérations ne modifie le répertoire de travail du parent.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un code de diagnostic du Toolchain. L’`Error` associée peut contenir un code du système d’exploitation ou davantage de contexte. Comparez l’identité pour classer l’échec ; ne comparez pas le texte du message, qui peut varier.

## Traitement

Fournissez un chemin de répertoire non vide. Si la validation réussit mais que le lancement échoue, vérifiez que le répertoire existe et que l’enfant peut y accéder sur la plateforme hôte.

Cette identité classe une erreur du domaine Process. Un enfant peut aussi écrire son propre message d’erreur ou quitter avec un code non nul sans produire cette identité. Les détails de l’erreur native et la formulation exacte du message peuvent varier selon la plateforme.

## Exemple

```cpp
auto configured = spec.set_working_directory(directory);
if (!configured)
{
    if (configured.error().identity() == vix::process::errors::invalid_working_directory)
    {
        // Supply a nonempty working-directory path.
    }
}
```

Ici, `spec` est un `vix::process::ProcessSpec` et `directory` est un `vix::files::Path`. Une configuration réussie ne vérifie pas que l’enfant pourra entrer dans ce répertoire au lancement.

## Code source

- [Errors.hpp : déclaration publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Errors.hpp#L187)
- [Fournisseur POSIX : Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows : handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)
- [Fournisseur WASI : lancement non pris en charge](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWasiUnsupported.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Dépannage](/docs/domains/process/troubleshooting/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
