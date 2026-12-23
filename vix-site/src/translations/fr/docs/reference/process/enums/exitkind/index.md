# vix::process::ExitKind

**En-tête :** `<vix/process/ExitStatus.hpp>` · **Espace de noms :** `vix::process`

Indique si la terminaison observée de l’enfant correspond à une sortie ordinaire ou anormale.

```cpp
enum class ExitKind
{
    exited,
    abnormal
};
```

## exited

Le fournisseur a observé une sortie ordinaire. [`ExitStatus::exit_code()`](/docs/reference/process/types/exitstatus/#exit-code) contient une valeur, qui peut être non nulle. Le programme enfant définit la signification d’un code non nul.

## abnormal

Le fournisseur POSIX a observé une terminaison par signal ; aucun code de sortie n’est fourni. Le fournisseur Windows rapporte le résultat numérique de `GetExitCodeProcess`, y compris celui d’un `TerminateProcess` forcé, comme `exited`. N’interprétez pas `abnormal` comme un enregistrement de signal portable ; ce type n’expose aucun numéro de signal.

## Exemple

Pour un `ExitStatus status` observé :

```cpp
if (status.kind() == vix::process::ExitKind::exited)
{
    auto code = status.exit_code();
    // Inspect the optional child-defined exit code.
}
else
{
    // No portable exit code or signal number is available here.
}
```

Cet état décrit la terminaison de l’enfant ; il n’indique pas si l’opération `wait()` précédente a elle-même réussi.

## Code source

- [ExitStatus.hpp : déclaration de l’énumération](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/ExitStatus.hpp#L173)
- [Fournisseur POSIX : Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows : handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Attente et issues](/docs/domains/process/waiting-and-outcomes/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
