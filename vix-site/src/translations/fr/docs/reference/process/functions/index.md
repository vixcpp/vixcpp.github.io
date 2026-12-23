# Fonctions de Process

Le domaine comporte une seule fonction libre publique. Configurez d’abord un [`ProcessSpec`](/docs/reference/process/types/processspec/) ; la construction et la configuration ne lancent aucun enfant.

- [`vix::process::spawn()`](/docs/reference/process/functions/spawn/) tente de démarrer un enfant configuré et retourne un [`Process`](/docs/reference/process/types/process/) géré en cas de réussite. La fonction n’attend pas sa sortie.

## Exemple

```cpp
auto started = vix::process::spawn(spec);
if (!started)
{
    // Inspect started.error() to classify the launch failure.
}
else
{
    auto child = started.take();
    // Observe the child's outcome with child.wait() when appropriate.
}
```

Ici, `spec` est un `vix::process::ProcessSpec` configuré. Si stdout ou stderr est relié à un tube, organisez la lecture de ces flux avant qu’une attente bloquante puisse dépendre de nouvelles écritures de l’enfant.

## Code source

- [Process.hpp : déclaration publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Process.hpp#L839)
- [Fournisseur POSIX : Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows : handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)
- [Fournisseur WASI : lancement non pris en charge](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWasiUnsupported.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Premiers pas](/docs/domains/process/getting-started/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
