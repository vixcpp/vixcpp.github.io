# Annulation et échéances

[`WaitOptions`](/docs/reference/process/types/waitoptions/) applique un [`CancellationToken`](/docs/reference/standard/types/cancellationtoken/) de Standard ou une [`Deadline`](/docs/reference/standard/types/deadline/) monotone facultative à **une seule opération d’attente**. Aucune de ces options ne limite la durée d’exécution de l’enfant. Elles n’annulent ni la lecture ni l’écriture d’un tube, n’interrompent pas un enfant bloqué, n’envoient pas de signal et ne ferment pas le handle de processus.

| Événement observé pendant que l’enfant s’exécute encore | Issue de `wait(WaitOptions)` | Enfant ensuite |
| --- | --- | --- |
| Demande sur le jeton | `CompletionStatus::Cancelled` | Continue jusqu’à sa sortie ou sa terminaison explicite. |
| Échéance atteinte | `CompletionStatus::Failure` avec [`wait_timed_out`](/docs/reference/process/errors/wait_timed_out/) | Continue jusqu’à sa sortie ou sa terminaison explicite. |
| Aucun des deux | L’attente continue et bloque son appelant. | Continue normalement. |

À chaque itération, le fournisseur vérifie la terminaison observée avant l’annulation et l’expiration. Une course peut donc produire un achèvement réussi même si une demande a également été enregistrée. Répéter l’attente avec de nouvelles options est valide ; un état de réussite est mis en cache. Une échéance déjà expirée ne donne pas nécessairement un dépassement de délai si la sortie de l’enfant peut être observée en premier. Aucun instant précis de réveil n’est garanti.

Le programme suivant garde un enfant bloqué sur son entrée standard reliée à un tube, laisse le parent attendre jusqu’à son échéance, puis termine explicitement l’enfant et attend sa sortie. L’enfant utilise l’entrée de Vix Standard ; le parent ne ferme pas son extrémité d’écriture avant l’échéance.

```text
process-wait/
├── vix.toml
└── src/
    └── main.cpp
```

**vix.toml**

```toml
format = 1

[project]
name = "process-wait"

[[targets]]
name = "process-wait"
kind = "executable"
sources = ["src/main.cpp"]

[targets.sdk]
private = ["Process"]
```

**src/main.cpp**

```cpp
#include <filesystem>
#include <vix/Args.hpp>
#include <vix/Deadline.hpp>
#include <vix/Duration.hpp>
#include <vix/Input.hpp>
#include <vix/Print.hpp>
#include <vix/files/Path.hpp>
#include <vix/process/ProcessDomain.hpp>
#include <utility>

int main(int argc, char** argv)
{
    auto arguments = vix::args(argc, argv);
    if (!arguments.empty() && arguments[0] == "--child")
    {
        auto line = vix::input();
        return line ? 0 : 1;
    }
    auto path = vix::files::Path::from_utf8(std::filesystem::absolute(argv[0]).string());
    if (!path)
    {
        return 2;
    }
    auto executable = vix::process::Executable::path(path.take());
    if (!executable)
    {
        return 3;
    }
    vix::process::ProcessSpec spec(executable.take());
    if (!spec.add_argument("--child"))
    {
        return 4;
    }
    spec.set_stdin(vix::process::StandardInput::pipe());
    auto started = vix::process::spawn(std::move(spec));
    if (!started)
    {
        return 5;
    }
    auto child = started.take();
    auto observed = child.wait(vix::process::WaitOptions{
        {}, vix::Deadline::after(vix::Duration::milliseconds(30))});
    bool timed_out = observed.status() == vix::CompletionStatus::Failure &&
        observed.error().identity() == vix::process::errors::wait_timed_out;
    if (!timed_out)
    {
        (void)child.terminate();
        (void)child.wait();
        return 6;
    }
    auto stopped = child.terminate();
    auto final_status = child.wait();
    if (!stopped || !final_status)
    {
        return 7;
    }
    return vix::print("wait timed out; termination observed") ? 0 : 8;
}
```

```console
$ vix build --quiet
$ vix run process-wait --quiet --diagnostics=off
wait timed out; termination observed
```

Sur l’hôte testé, les deux commandes ont retourné le code zéro. Le transcript indique les conditions vérifiées par le parent, sans identifiant numérique de processus ni mesure de durée. L’enfant attendait encore lorsque l’échéance a été atteinte. `terminate()` a demandé une terminaison forcée, et le dernier `wait()` sans limite a confirmé la sortie. Si l’enfant pouvait se terminer indépendamment, l’attente initiale pourrait légitimement observer une réussite ; un délai supposé ne constitue pas une preuve de synchronisation.

Une `CancellationSource` peut demander l’annulation d’une attente depuis un autre thread. La demande n’a aucune autorité sur l’enfant lui-même. L’appelant doit conserver le `Process`, décider d’attendre à nouveau ou de le terminer et gérer séparément la durée de vie des extrémités des tubes. Annuler une attente n’efface pas les effets déjà produits par l’enfant.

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
