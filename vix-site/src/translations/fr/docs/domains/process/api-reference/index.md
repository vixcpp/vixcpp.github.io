# Référence API

La [référence des symboles Process](/docs/reference/process/) décrit les types publics, les fabriques, les méthodes, la fonction `spawn()`, l’énumération `ExitKind` et les 20 identités d’erreur. L’en-tête général `<vix/process/ProcessDomain.hpp>` inclut les en-têtes destinés aux applications sans ajouter d’autre identité d’API. Les types d’état privés et les fonctions auxiliaires des fournisseurs sont exclus.

| Groupe d’API | Point de départ |
| --- | --- |
| Configuration du lancement | [`Executable`](/docs/reference/process/types/executable/), [`ProcessSpec`](/docs/reference/process/types/processspec/), [`Environment`](/docs/reference/process/types/environment/) |
| Flux standard | [`StandardInput`](/docs/reference/process/types/standardinput/), [`StandardOutput`](/docs/reference/process/types/standardoutput/), [`StandardError`](/docs/reference/process/types/standarderror/) |
| Processus enfant et tubes | [`Process`](/docs/reference/process/types/process/), [`ChildInput`](/docs/reference/process/types/childinput/), [`ChildOutput`](/docs/reference/process/types/childoutput/) |
| Issues | [`WaitOptions`](/docs/reference/process/types/waitoptions/), [`ExitStatus`](/docs/reference/process/types/exitstatus/), [`ExitKind`](/docs/reference/process/enums/exitkind/), [`ProcessId`](/docs/reference/process/types/processid/) |
| Échecs | [Identités d’erreur de Process](/docs/reference/process/errors/) |

La référence est liée à la révision source `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`. Les exemples complets ont été exécutés avec `vix 3.0.0-dev.127227c` installé ; un SDK installé peut exposer une autre révision.

## Code source

- [Process.hpp : handle du processus, attente, terminaison et transfert des tubes](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Process.hpp)
- [ProcessPosix.cpp : fournisseur Linux, macOS et Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp : fournisseur Windows](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)

## Documentation associée

- [Présentation de Process](/docs/domains/process/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
- [Domaine Files](/docs/domains/files/)
- [Plateformes prises en charge](/docs/domains/process/platform-security/)
