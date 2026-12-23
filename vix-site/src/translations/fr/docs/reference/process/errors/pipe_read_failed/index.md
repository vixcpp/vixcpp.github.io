# vix::process::errors::pipe_read_failed

**En-tête :** `<vix/process/Errors.hpp>` · **Domaine :** `vix.process` · **Code :** `18`

```cpp
inline constexpr auto pipe_read_failed = ErrorIdentity::define<"vix.process">(18);
```

Une lecture native dans le tube stdout ou stderr de l’enfant a échoué. [`ChildOutput::read_some()`](/docs/reference/process/types/childoutput/) retourne alors un `Result` en échec. Avec un tampon de destination non vide, une lecture réussie de zéro octet indique plutôt la fin de fichier.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un code de diagnostic du Toolchain. L’`Error` associée peut contenir un code du système d’exploitation ou davantage de contexte. Comparez l’identité pour classer l’échec ; ne comparez pas le texte du message, qui peut varier.

## Traitement

Ne traitez pas une sortie partielle comme une réponse complète. Examinez l’erreur native de lecture, fermez l’extrémité si nécessaire et attendez ou terminez l’enfant séparément.

Cette identité classe une erreur du domaine Process. Un enfant peut aussi écrire son propre message d’erreur ou quitter avec un code non nul sans produire cette identité. Les détails de l’erreur native et la formulation exacte du message peuvent varier selon la plateforme.

## Exemple

```cpp
std::array<std::byte, 4096> buffer{};
auto count = output.read_some(buffer);
if (!count)
{
    if (count.error().identity() == vix::process::errors::pipe_read_failed)
    {
        // The bytes read before this call remain the application's data.
    }
}
```

Ici, `output` est un `vix::process::ChildOutput` ouvert. La lecture peut bloquer ; cette erreur n’implique pas que l’enfant s’est terminé. Observez son état séparément.

## Code source

- [Errors.hpp : déclaration publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Errors.hpp#L434)
- [Fournisseur POSIX : Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows : handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Dépannage](/docs/domains/process/troubleshooting/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
