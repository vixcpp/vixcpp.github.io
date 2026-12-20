# vix::process::errors::unsupported_capability

**En-tête :** `<vix/process/Errors.hpp>` · **Domaine :** `vix.process` · **Code :** `20`

```cpp
inline constexpr auto unsupported_capability = ErrorIdentity::define<"vix.process">(20);
```

L’opération Process demandée n’est pas disponible sur la plateforme sélectionnée. Le fournisseur WASI Preview 2 actuel retourne cette identité pour `spawn()`, car il ne peut pas créer de processus enfants natifs. Les déclarations publiques y restent disponibles, mais ce fournisseur ne permet pas d’obtenir un `Process` valide.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un code de diagnostic du Toolchain. L’`Error` associée peut contenir un code du système d’exploitation ou davantage de contexte. Comparez l’identité pour classer l’échec ; ne comparez pas le texte du message, qui peut varier.

## Traitement

Le fournisseur WASI Preview 2 expose la déclaration, mais ne peut pas créer de processus enfants natifs. Choisissez un hôte pris en charge ou utilisez une fonctionnalité propre à l’hôte en dehors de cette API.

Cette identité classe une erreur du domaine Process. Un enfant peut aussi écrire son propre message d’erreur ou quitter avec un code non nul sans produire cette identité. Les détails de l’erreur native et la formulation exacte du message peuvent varier selon la plateforme.

## Exemple

```cpp
auto started = vix::process::spawn(spec);
if (!started)
{
    if (started.error().identity() == vix::process::errors::unsupported_capability)
    {
        // This host cannot perform the requested process operation.
    }
}
```

Ici, `spec` est un `vix::process::ProcessSpec` configuré. Cette classification diffère d’un échec de lancement ordinaire sur un hôte capable de créer des enfants.

## Code source

- [Errors.hpp : déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Errors.hpp#L480)
- [Fournisseur WASI : lancement non pris en charge](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWasiUnsupported.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Dépannage](/docs/domains/process/troubleshooting/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
