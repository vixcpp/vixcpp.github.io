# vix::process::errors::access_denied

**En-tête :** `<vix/process/Errors.hpp>` · **Domaine :** `vix.process` · **Code :** `3`

```cpp
inline constexpr auto access_denied = ErrorIdentity::define<"vix.process">(3);
```

Le système d’exploitation a refusé le lancement d’un processus ou l’accès à l’exécutable, au répertoire de travail ou à une ressource de flux configurée.

Il s’agit d’une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution, et non d’un code de diagnostic du Toolchain. L’`Error` associée peut contenir un code du système d’exploitation ou davantage de contexte. Comparez l’identité pour classer l’échec ; ne comparez pas le texte du message, qui peut varier.

## Traitement

Vérifiez les permissions de l’exécutable, la traversée des répertoires et l’accès au répertoire de travail ou aux fichiers associés aux flux. Le système d’exploitation reste l’autorité pour ces permissions.

Cette identité classe une erreur du domaine Process. Un enfant peut aussi écrire son propre message d’erreur ou quitter avec un code non nul sans produire cette identité. Les détails de l’erreur native et la formulation exacte du message peuvent varier selon la plateforme.

## Exemple

Ici, `spec` est un `ProcessSpec` déjà configuré. Un lancement refusé ne retourne aucun processus enfant géré.

```cpp
auto started = vix::process::spawn(spec);
if (!started &&
    started.error().identity() == vix::process::errors::access_denied)
{
    // Inspect the selected executable and required resource permissions.
}
```

## Code source

- [Errors.hpp : identité publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Errors.hpp#L125)
- [ProcessPosix.cpp : comportement POSIX](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp : comportement Windows](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Dépannage](/docs/domains/process/troubleshooting/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
