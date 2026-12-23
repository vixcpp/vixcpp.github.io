# vix::process::errors::invalid_argument

**En-tête :** `<vix/process/Errors.hpp>` · **Domaine :** `vix.process` · **Code :** `4`

```cpp
inline constexpr auto invalid_argument = ErrorIdentity::define<"vix.process">(4);
```

Le sélecteur d’exécutable ou un argument de l’enfant a échoué à la validation. Un chemin d’exécutable vide, un nom `search_path()` invalide, des données UTF-8 invalides ou un caractère NUL intégré peuvent produire cette identité. Windows l’utilise également si la ligne de commande construite dépasse sa limite native. La construction d’un [`ProcessSpec`](/docs/reference/process/types/processspec/) ne résout pas l’exécutable.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un code de diagnostic du Toolchain. L’`Error` associée peut contenir un code du système d’exploitation ou davantage de contexte. Comparez l’identité pour classer l’échec ; ne comparez pas le texte du message, qui peut varier.

## Traitement

Fournissez un nom d’exécutable ou un argument UTF-8 valide, sans caractère NUL intégré. `search_path()` exige un nom de base sans séparateur de répertoire ; utilisez `path()` pour un chemin. Sous Windows, raccourcissez une ligne de commande trop longue.

Cette identité classe une erreur du domaine Process. Un enfant peut aussi écrire son propre message d’erreur ou quitter avec un code non nul sans produire cette identité. Les détails de l’erreur native et la formulation exacte du message peuvent varier selon la plateforme.

## Exemple

Vérifiez la validation avant de construire une spécification de processus :

```cpp
auto executable = vix::process::Executable::search_path(program_name);
if (!executable)
{
    if (executable.error().identity() == vix::process::errors::invalid_argument)
    {
        // program_name is not a valid search name.
    }
}
```

Ici, `program_name` est un `std::string_view`. Un nom de recherche valide reste soumis à résolution lors du lancement du processus.

## Code source

- [Errors.hpp : déclaration publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Errors.hpp#L147)
- [Fournisseur POSIX : Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows : handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)
- [Fournisseur WASI : lancement non pris en charge](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWasiUnsupported.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Dépannage](/docs/domains/process/troubleshooting/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
