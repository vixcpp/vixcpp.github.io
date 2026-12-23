# Énumérations de Process

`ExitKind` classe une terminaison observée de l’enfant. Il ne représente ni une erreur d’opération Process, ni un numéro de signal du système d’exploitation, ni une interprétation propre à l’application d’un code de sortie non nul.

- [`ExitKind`](/docs/reference/process/enums/exitkind/) classe la terminaison de l’enfant.

## Code source

- [ExitStatus.hpp : déclaration de l’énumération](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/ExitStatus.hpp#L173)
- [Fournisseur POSIX : Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows : handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Attente et issues](/docs/domains/process/waiting-and-outcomes/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
