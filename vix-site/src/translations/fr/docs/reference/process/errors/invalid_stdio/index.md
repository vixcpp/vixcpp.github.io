# vix::process::errors::invalid_stdio

**En-tête :** `<vix/process/Errors.hpp>` · **Domaine :** `vix.process` · **Code :** `7`

```cpp
inline constexpr auto invalid_stdio = ErrorIdentity::define<"vix.process">(7);
```

Un flux standard configuré n’a pas pu être préparé pendant la création du processus. Les fournisseurs POSIX et Windows rapportent cette identité lorsque la duplication d’un flux associé à un fichier échoue. Windows peut également la rapporter lors de la préparation des handles standards hérités. Il s’agit d’un échec de lancement, avant le retour d’un [`Process`](/docs/reference/process/types/process/) utilisable.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un code de diagnostic du Toolchain. L’`Error` associée peut contenir un code du système d’exploitation ou davantage de contexte. Comparez l’identité pour classer l’échec ; ne comparez pas le texte du message, qui peut varier.

## Traitement

Conservez les objets `files::File` associés aux flux ouverts avec les accès nécessaires jusqu’à la fin de `spawn()`. Vérifiez que les handles standards hérités sont valides dans l’environnement du parent.

Cette identité classe une erreur du domaine Process. Un enfant peut aussi écrire son propre message d’erreur ou quitter avec un code non nul sans produire cette identité. Les détails de l’erreur native et la formulation exacte du message peuvent varier selon la plateforme.

## Exemple

```cpp
auto started = vix::process::spawn(spec);
if (!started)
{
    if (started.error().identity() == vix::process::errors::invalid_stdio)
    {
        // Inspect the configured stdin, stdout, and stderr resources.
    }
}
```

Ici, `spec` est un `vix::process::ProcessSpec` configuré. Les configurations de flux associés à un fichier empruntent leurs objets `vix::files::File` ; conservez ceux-ci jusqu’au retour de `spawn()`.

## Code source

- [Errors.hpp : déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Errors.hpp#L207)
- [Fournisseur POSIX : Linux, macOS et Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows : handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Dépannage](/docs/domains/process/troubleshooting/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
