# Flux standard et tubes

Un nouveau [`ProcessSpec`](/docs/reference/process/types/processspec/) hérite de stdin, stdout et stderr. Chaque flux peut aussi être configuré vers `null`, un tube ou un [`files::File`](/docs/reference/files/types/file/) ouvert avec un accès compatible. `StandardError::merge_with_stdout()` dirige stderr vers la destination configurée pour stdout. Ces choix sont indépendants, sauf fusion explicite. Ils ne modifient pas ce que l’enfant ou le parent affiche. Les politiques fondées sur un fichier empruntent le `File` jusqu’à ce que `spawn()` duplique son handle natif ; gardez-le ouvert avec le mode d’accès requis pendant cet appel. La position du fichier et son partage externe suivent le handle natif. Vix ne tronque pas un fichier simplement parce qu’il est choisi comme stdout.

| Politique | Observation du côté parent |
| --- | --- |
| `inherit()` | L’enfant utilise le flux standard hérité correspondant. Le parent ne reçoit pas d’objet `ChildInput` ou `ChildOutput`. |
| `null()` | Le flux est relié au périphérique nul de la plateforme. |
| `pipe()` | `Process` possède initialement une extrémité du côté parent ; `take_stdin()`, `take_stdout()` ou `take_stderr()` la transfère une fois. |
| `from_file()` / `to_file()` | L’enfant reçoit une copie du handle Files ouvert fourni ; le parent conserve son `File`. |
| stderr `merge_with_stdout()` | Les deux flux de sortie de l’enfant utilisent la destination stdout. Aucun tube stderr distinct n’est créé. |

## Contrat du flux d’octets

[`ChildInput::write_some()`](/docs/reference/process/types/childinput/#write-some) et [`ChildOutput::read_some()`](/docs/reference/process/types/childoutput/#read-some) transfèrent des octets de manière synchrone. Un résultat positif peut être inférieur à la taille de la plage demandée. Une lecture de zéro octet signifie la fin de flux après la fermeture de tous les rédacteurs du tube. Une plage de longueur nulle retourne zéro sans entrée-sortie ; ne confondez pas ce résultat avec la fin de flux. Si le lecteur d’un tube est fermé, `write_some()` signale [`broken_pipe`](/docs/reference/process/errors/broken_pipe/) lorsque le fournisseur peut classer l’erreur ; le fournisseur POSIX supprime uniquement le SIGPIPE provoqué par cette écriture et préserve un signal déjà en attente pour l’appelant. `close()` libère explicitement une extrémité et signale les erreurs de fermeture. Répéter la fermeture après une première fermeture réussie viole le contrat ; une erreur de fermeture antérieure est mise en cache.

Cet exemple complet écrit une ligne dans l’entrée d’un enfant, ferme l’extrémité d’écriture, lit sa sortie standard jusqu’à la fin de flux et attend une sortie réussie. L’enfant utilise [`vix::input()`](/docs/reference/standard/functions/input/) et [`vix::print()`](/docs/reference/standard/functions/print/).

**main.cpp**

```cpp
#include <array>
#include <cstddef>
#include <span>
#include <string>
#include <vix/Args.hpp>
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
        return line && vix::print(line.value()) ? 0 : 1;
    }
    auto path = vix::files::Path::from_utf8(argv[0]);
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
    spec.set_stdout(vix::process::StandardOutput::pipe());
    auto started = vix::process::spawn(std::move(spec));
    if (!started)
    {
        return 5;
    }
    auto child = started.take();
    auto input_result = child.take_stdin();
    auto output_result = child.take_stdout();
    if (!input_result || !output_result)
    {
        (void)child.terminate();
        (void)child.wait();
        return 6;
    }
    auto input = input_result.take();
    auto output = output_result.take();
    const std::string message = "sample\n";
    std::size_t sent = 0;
    while (sent < message.size())
    {
        auto bytes = std::as_bytes(std::span(message.data() + sent, message.size() - sent));
        auto written = input.write_some(bytes);
        if (!written)
        {
            (void)child.terminate();
            (void)child.wait();
            return 7;
        }
        sent += written.value();
    }
    if (!input.close())
    {
        (void)child.terminate();
        (void)child.wait();
        return 8;
    }
    std::string received;
    std::array<std::byte, 64> buffer{};
    for (;;)
    {
        auto count = output.read_some(buffer);
        if (!count)
        {
            (void)child.terminate();
            (void)child.wait();
            return 9;
        }
        if (count.value() == 0)
        {
            break;
        }
        received.append(reinterpret_cast<const char*>(buffer.data()), count.value());
    }
    if (!output.close())
    {
        (void)child.wait();
        return 10;
    }
    auto status = child.wait();
    if (!status || !status.value().succeeded())
    {
        return 11;
    }
    if (!received.empty() && received.back() == '\n')
    {
        received.pop_back();
    }
    return vix::print(received) ? 0 : 12;
}
```

```console
$ vix main.cpp
sample
```

La sortie réussie est `sample`. Fermer stdin compte lorsque l’enfant lit jusqu’à la fin de flux. Les lectures et écritures des tubes portent sur des octets ; une écriture ne correspond pas nécessairement à une seule lecture. La boucle traite les lectures et écritures partielles. Elle n’impose pas de limite générale à la sortie : pour une sortie d’enfant non fiable ou non bornée, comptez les octets et arrêtez-vous ou envoyez-les vers une destination contrôlée selon la politique de l’application.

## Blocage et interblocage

```text
parent: wait for child exit  <--- child: write to full stdout pipe
parent: read only stdout    <--- child: write to full stderr pipe
parent: write to stdin      <--- child: wait for parent to drain stdout
```

La capacité des tubes est finie. `wait()` ne vide aucun tube. Si l’enfant peut produire beaucoup de données à la fois sur stdout et stderr, lisez les deux simultanément, fusionnez-les si leur séparation n’est pas nécessaire ou redirigez-en un vers un fichier adapté. Lorsqu’une entrée stdin importante est envoyée pendant la collecte des sorties, organisez une progression indépendante pour l’écriture et la lecture, puis fermez l’extrémité d’écriture une fois l’envoi terminé. Garder une extrémité d’écriture supplémentaire ouverte peut empêcher la fin de flux. Ces tâches de communication relèvent de l’application ; le domaine Process ne fournit ni `communicate()` exempt d’interblocages ni collecteur de sortie complète. Une attente temporisée peut arrêter l’attente du parent, mais ne débloque ni ne termine l’enfant.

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
