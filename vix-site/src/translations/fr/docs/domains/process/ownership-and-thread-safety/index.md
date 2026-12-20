# Propriété et sûreté entre threads

[`Executable`](/docs/reference/process/types/executable/), [`Environment`](/docs/reference/process/types/environment/) et [`ProcessSpec`](/docs/reference/process/types/processspec/) sont des objets de configuration. `ProcessSpec` copie ses arguments et possède une configuration mutable indépendante ; les valeurs `Executable` et `Environment` partagent un état interne immuable entre leurs copies. Les politiques de flux associés à un fichier constituent une exception voulue : elles contiennent un pointeur `files::File*` emprunté jusqu’à ce que `spawn()` duplique le handle natif. Gardez ce `File` en vie et ouvert avec le mode d’accès approprié pendant le lancement. Déplacer un objet de configuration transfère son état ; n’utilisez pas un objet après déplacement sauf si son API l’autorise explicitement.

[`Process`](/docs/reference/process/types/process/) possède exclusivement un enregistrement de contrôle et les extrémités de tubes qui n’ont pas encore été transférées. Il est constructible par déplacement et non copiable. Les méthodes ne peuvent pas être appelées sur un `Process` après déplacement ; le fournisseur traite cet usage comme une violation du contrat et termine le processus. `take_stdin()`, `take_stdout()` et `take_stderr()` transfèrent chacune une extrémité exactement une fois. L’objet [`ChildInput`](/docs/reference/process/types/childinput/) ou [`ChildOutput`](/docs/reference/process/types/childoutput/) retourné possède indépendamment son extrémité et peut survivre à l’objet C++ `Process`, même si le processus enfant a déjà quitté.

| Objet ou opération | Usage concurrent établi par le code source et les tests | Limite d’exclusivité |
| --- | --- | --- |
| Spécifications ou processus indépendants | Des objets distincts peuvent être utilisés par des threads distincts. | Les ressources du système d’exploitation parent partagées, comme un fichier hérité, restent soumises à leurs propres règles. |
| Enregistrement d’observation d’un `Process` | Plusieurs appelants de l’attente synchronisent l’état de sortie mis en cache ; la terminaison peut entrer en concurrence avec la sortie et son observation. | Ne déplacez ni ne détruisez le même objet C++ `Process` pendant l’exécution d’une de ses méthodes. Les membres de transfert de tubes modifient des champs d’extrémité non synchronisés ; sérialisez ces opérations. |
| `ChildInput` ou `ChildOutput` | Une extrémité d’entrée et une extrémité de sortie peuvent progresser indépendamment. | Le descripteur et l’état de fermeture d’une même extrémité ne sont pas synchronisés. Ne faites pas entrer sa lecture ou son écriture en concurrence avec sa fermeture, son déplacement ou sa destruction. |
| `ProcessSpec` | Les copies peuvent être configurées indépendamment. | Modifier et lire ou copier simultanément la même spécification exige une synchronisation externe. |
| `Environment` et `Executable` | Les copies de l’état immuable peuvent être lues ou utilisées indépendamment. | L’affectation, le déplacement ou la destruction du même objet ne doivent pas entrer en concurrence avec un appel de méthode. |
| `ExitStatus` et `ProcessId` | Les copies indépendantes de ces valeurs peuvent être lues simultanément. | Modifier un objet valeur partagé exige la synchronisation C++ ordinaire. |

Un identifiant numérique ne possède ni ne protège un processus. L’attente, la terminaison et les entrées-sorties des tubes sont des opérations distinctes avec des durées de vie distinctes. Gardez les tampons transmis à une lecture ou écriture bloquante jusqu’au retour de l’appel. `read_some()` n’écrit dans la plage fournie que le nombre d’octets retourné ; `write_some()` peut n’en consommer qu’une partie. `wait()` synchronise l’état du processus, pas automatiquement les données de l’application auxquelles d’autres threads accèdent simultanément.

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
