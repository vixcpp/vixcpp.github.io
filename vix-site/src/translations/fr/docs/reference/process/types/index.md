# Types de Process

Les valeurs de configuration existent avant la création de l’enfant. Un `Process` et les extrémités de ses tubes n’existent qu’après un `spawn()` réussi ; les extrémités peuvent être transférées indépendamment du handle de processus. Les références ci-dessous définissent les opérations et les règles de durée de vie de chaque type.

- [`vix::process::Executable`](/docs/reference/process/types/executable/) : sélection d’exécutable possédée et réutilisable. Elle ne lance ni n’examine un programme.
- [`vix::process::Environment`](/docs/reference/process/types/environment/) : configuration immuable de l’environnement de l’enfant. Les noms POSIX sont sensibles à la casse ; la comparaison Windows ne l’est pas.
- [`vix::process::ProcessSpec`](/docs/reference/process/types/processspec/) : configuration de lancement possédée, à l’exception des politiques de flux associés à un fichier qui empruntent un [`files::File`](/docs/reference/files/types/file/) jusqu’à la fin de `spawn()`.
- [`vix::process::StandardInput`](/docs/reference/process/types/standardinput/) : politique d’entrée standard de l’enfant. Le mode sélectionné est indépendant de stdout et stderr.
- [`vix::process::StandardOutput`](/docs/reference/process/types/standardoutput/) : politique de sortie standard de l’enfant.
- [`vix::process::StandardError`](/docs/reference/process/types/standarderror/) : politique de sortie d’erreur standard de l’enfant. Elle peut être indépendante ou fusionnée avec stdout.
- [`vix::process::Process`](/docs/reference/process/types/process/) : handle d’enfant géré, non copiable. Préservez sa durée de vie pendant les appels de méthode ; sérialisez le transfert d’extrémités et la destruction par rapport aux autres accès.
- [`vix::process::ChildInput`](/docs/reference/process/types/childinput/) : extrémité d’écriture exclusive du parent vers stdin de l’enfant. Ne fermez pas cet objet pendant une écriture concurrente.
- [`vix::process::ChildOutput`](/docs/reference/process/types/childoutput/) : extrémité de lecture exclusive du parent depuis stdout ou stderr de l’enfant. Ne fermez pas cet objet pendant une lecture concurrente.
- [`vix::process::ProcessId`](/docs/reference/process/types/processid/) : identité opaque de processus destinée au diagnostic. Un PID natif peut être réutilisé et ne confère aucune propriété.
- [`vix::process::ExitStatus`](/docs/reference/process/types/exitstatus/) : issue observée de l’enfant. Un code de sortie non nul est une issue, pas un échec de l’opération Process.
- [`vix::process::WaitOptions`](/docs/reference/process/types/waitoptions/) : valeur contenant un jeton d’annulation et une échéance facultative pour `Process::wait()`. Les deux valeurs par défaut signifient une attente sans limite.

## Exemple

```cpp
auto executable = vix::process::Executable::search_path(program_name);
if (executable)
{
    vix::process::ProcessSpec spec(executable.take());
    spec.set_stdout(vix::process::StandardOutput::pipe());
    // spawn(spec) creates the child; spec alone does not.
}
```

Ici, `program_name` est un nom de recherche `std::string_view` valide. Un tube sélectionné dans la spécification appartient au `Process` retourné jusqu’à ce que `take_stdout()` transfère son extrémité du côté parent.

## Code source

- [ProcessDomain.hpp : déclaration publique](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/ProcessDomain.hpp)
- [Fournisseur POSIX : Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Fournisseur Windows : handles de processus et configuration des flux](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)
- [Fournisseur WASI : lancement non pris en charge](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWasiUnsupported.cpp)

## Documentation associée

- [Modèle Process](/docs/domains/process/)
- [Concepts Process](/docs/domains/process/api-reference/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs](/docs/standard/results-errors/)
