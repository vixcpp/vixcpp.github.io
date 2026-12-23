# vix::process::errors::not_executable

**En-tête :** `<vix/process/Errors.hpp>` · **Domaine :** `vix.process` · **Code :** `2`

```cpp
inline constexpr auto not_executable = ErrorIdentity::define<"vix.process">(2);
```

Sous Windows, le fournisseur associe à cette identité l’erreur native de format d’exécutable invalide lors d’un échec de `spawn()`. Le fournisseur POSIX ne produit actuellement pas cette identité ; sa classification d’une erreur native comparable peut différer. L’existence d’un fichier ne prouve pas que le système d’exploitation peut l’exécuter.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un code de diagnostic du Toolchain. L’`Error` associée peut contenir un code du système d’exploitation ou davantage de contexte. Comparez l’identité pour classer l’échec ; ne comparez pas le texte du message, qui peut varier.

## Traitement

Vérifiez le format de l’exécutable Windows et les permissions d’accès. Cette identité correspond à une classification du fournisseur Windows ; un hôte POSIX peut classer autrement un échec natif similaire.

Cette identité classe une erreur du domaine Process. Un enfant peut aussi écrire son propre message d’erreur ou quitter avec un code non nul sans produire cette identité. Les détails de l’erreur native et la formulation exacte du message peuvent varier selon la plateforme.

## Exemple

```cpp
auto started = vix::process::spawn(spec);
if (!started)
{
    if (started.error().identity() == vix::process::errors::not_executable)
    {
        // Select a program in a format supported by this host.
    }
}
```

Ici, `spec` est un `vix::process::ProcessSpec` configuré. Sur une autre plateforme, examinez l’erreur retournée sans supposer cette identité particulière.

## Code source

- [Errors.hpp : déclaration publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Errors.hpp#L103)
- [Fournisseur Windows : handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Dépannage](/docs/domains/process/troubleshooting/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
