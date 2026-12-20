# vix::process::errors::spawn_failed

**En-tête :** `<vix/process/Errors.hpp>` · **Domaine :** `vix.process` · **Code :** `12`

```cpp
inline constexpr auto spawn_failed = ErrorIdentity::define<"vix.process">(12);
```

`spawn()` n’a pas pu achever la création ou le lancement de l’enfant, et le fournisseur n’a pas associé l’échec à une identité Process plus précise. Le fournisseur POSIX l’utilise pour plusieurs échecs de préparation et de lancement ; Windows l’utilise pour plusieurs échecs de préparation native et de `CreateProcessW`. Elle ne représente pas un enfant lancé qui quitte ensuite avec un code non nul.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un code de diagnostic du Toolchain. L’`Error` associée peut contenir un code du système d’exploitation ou davantage de contexte. Comparez l’identité pour classer l’échec ; ne comparez pas le texte du message, qui peut varier.

## Traitement

Examinez l’erreur native associée ainsi que l’exécutable, le répertoire et les flux configurés. Le fournisseur n’a pas pu achever le lancement, mais cette identité ne désigne pas une cause universelle.

Cette identité classe une erreur du domaine Process. Un enfant peut aussi écrire son propre message d’erreur ou quitter avec un code non nul sans produire cette identité. Les détails de l’erreur native et la formulation exacte du message peuvent varier selon la plateforme.

## Exemple

```cpp
auto started = vix::process::spawn(spec);
if (!started)
{
    if (started.error().identity() == vix::process::errors::spawn_failed)
    {
        // Inspect the error context; no Process handle was returned.
    }
}
```

Ici, `spec` est un `vix::process::ProcessSpec` configuré. Ce résultat ne contient aucun état de sortie d’enfant ; un enfant créé avec succès doit être observé au moyen de son handle `Process`.

## Code source

- [Errors.hpp : déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Errors.hpp#L309)
- [Fournisseur POSIX : Linux, macOS et Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows : handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Dépannage](/docs/domains/process/troubleshooting/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
