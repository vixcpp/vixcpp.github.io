# vix::process::errors::resource_exhausted

**En-tête :** `<vix/process/Errors.hpp>` · **Domaine :** `vix.process` · **Code :** `11`

```cpp
inline constexpr auto resource_exhausted = ErrorIdentity::define<"vix.process">(11);
```

Le fournisseur a classé un échec d’allocation de ressource native sous cette identité. Il y associe certaines erreurs de création de descripteur, de handle ou de processus ; sous POSIX, le mécanisme de collecte peut aussi la rapporter si son thread auxiliaire ne peut pas démarrer. D’autres échecs d’allocation peuvent être rapportés comme [`spawn_failed`](/docs/reference/process/errors/spawn_failed/) selon leur origine. Cette identité ne garantit ni limite de ressources particulière ni délai de nouvelle tentative.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un code de diagnostic du Toolchain. L’`Error` associée peut contenir un code du système d’exploitation ou davantage de contexte. Comparez l’identité pour classer l’échec ; ne comparez pas le texte du message, qui peut varier.

## Traitement

Réduisez le nombre d’enfants simultanés et de handles ou descripteurs ouverts ; réessayez uniquement selon une politique applicative qui borne les tentatives répétées. La création des processus, tubes et threads auxiliaires consomme des ressources finies.

Cette identité classe une erreur du domaine Process. Un enfant peut aussi écrire son propre message d’erreur ou quitter avec un code non nul sans produire cette identité. Les détails de l’erreur native et la formulation exacte du message peuvent varier selon la plateforme.

## Exemple

```cpp
auto started = vix::process::spawn(spec);
if (!started)
{
    if (started.error().identity() == vix::process::errors::resource_exhausted)
    {
        // Apply the application's process admission or retry policy.
    }
}
```

Ici, `spec` est un `vix::process::ProcessSpec` configuré. Libérer les handles possédés peut aider, mais une nouvelle tentative peut encore échouer, car d’autres logiciels partagent les ressources du système.

## Code source

- [Errors.hpp : déclaration publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Errors.hpp#L291)
- [Fournisseur POSIX : Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows : handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Dépannage](/docs/domains/process/troubleshooting/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
