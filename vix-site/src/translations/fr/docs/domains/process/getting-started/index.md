## Premiers pas {#getting-started}

Process lance un programme natif et permet au parent d’observer son issue. Le premier exemple utilise Git, qui doit être installé et accessible dans `PATH` sous Linux, macOS ou Windows. Vérifiez que `git --version` fonctionne dans votre terminal avant d’exécuter le programme.

Enregistrez ce programme complet sous le nom `main.cpp`, puis lancez-le par [exécution directe du fichier source](/docs/toolchain/commands/run/).

**main.cpp**

```cpp
#include <utility>
#include <vix/Print.hpp>
#include <vix/process/ProcessDomain.hpp>

int main()
{
    auto executable = vix::process::Executable::search_path("git");
    if (!executable)
    {
        return 1;
    }
    vix::process::ProcessSpec spec(executable.take());
    if (!spec.add_argument("--version"))
    {
        return 2;
    }
    auto started = vix::process::spawn(std::move(spec));
    if (!started)
    {
        return 3;
    }
    auto child = started.take();
    auto status = child.wait();
    if (!status)
    {
        return 4;
    }
    return vix::print("Git succeeded:", status.value().succeeded()) ? 0 : 5;
}
```

```console
$ vix main.cpp
git version 2.43.0
Git succeeded: true
```

Il s’agit de la sortie observée sur l’hôte Linux de test ; votre version de Git peut différer. L’enfant hérite de stdout et Git affiche donc lui-même sa version. Le parent affiche le résultat après le retour de [`wait()`](/docs/reference/process/types/process/#wait). [`Executable::search_path()`](/docs/reference/process/types/executable/#search-path) mémorise le nom ; [`ProcessSpec::add_argument()`](/docs/reference/process/types/processspec/#add-argument) mémorise `--version` ; [`spawn()`](/docs/reference/process/functions/spawn/) résout le nom et lance l’enfant. La réussite du lancement et celle de l’enfant sont deux résultats distincts. Le programme retourne un code non nul si la sélection, la configuration, le lancement, l’attente ou l’affichage échoue.

### Deux cibles exécutables {#getting-started--two-executable-targets}

Pour utiliser un enfant appartenant à votre projet, créez ce projet natif. Le parent reçoit le chemin réel de l’exécutable enfant comme argument ; il ne déduit pas ce chemin de `argv[0]` et ne suppose pas que le répertoire du contexte de compilation porte un nom fixe.

```text
process-pair/
├── vix.toml
└── src/
    ├── child.cpp
    └── parent.cpp
```

**vix.toml**

```toml
format = 1

[project]
name = "process-pair"

[[targets]]
name = "child"
kind = "executable"
sources = ["src/child.cpp"]

[[targets]]
name = "parent"
kind = "executable"
sources = ["src/parent.cpp"]

[targets.sdk]
private = ["Process"]
```

**src/child.cpp**

```cpp
#include <vix/Args.hpp>
#include <vix/Print.hpp>

int main(int argc, char** argv)
{
    auto arguments = vix::args(argc, argv);
    if (arguments.size() != 1)
    {
        return 1;
    }
    return vix::print("Child received:", arguments[0]) ? 0 : 2;
}
```

**src/parent.cpp**

```cpp
#include <utility>
#include <vix/Args.hpp>
#include <vix/Print.hpp>
#include <vix/files/Path.hpp>
#include <vix/process/ProcessDomain.hpp>

int main(int argc, char** argv)
{
    auto arguments = vix::args(argc, argv);
    if (arguments.size() != 1)
    {
        return 1;
    }
    auto path = vix::files::Path::from_utf8(arguments[0]);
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
    if (!spec.add_argument("two words"))
    {
        return 4;
    }
    auto started = vix::process::spawn(std::move(spec));
    if (!started)
    {
        return 5;
    }
    auto child = started.take();
    auto status = child.wait();
    if (!status)
    {
        return 6;
    }
    return vix::print("Child succeeded:", status.value().succeeded()) ? 0 : 7;
}
```

Seul `parent` utilise l’API Process : sa cible sélectionne donc le composant SDK `Process`. [`vix.toml`](/docs/toolchain/manifests/vix-toml/#field-targets-sdk) déclare les deux cibles ; l’enfant utilise le Standard du SDK installé. Le composant `Process` apporte ses dépendances publiques Standard et Files.

Sous Linux et macOS, construisez les deux cibles avec [`vix build`](/docs/toolchain/commands/build/), repérez l’artefact enfant nouvellement produit, puis transmettez son chemin après `--` à [`vix run`](/docs/toolchain/commands/run/) :

```bash
vix build
child=$(find .vix/build -type f -path '*/backend/child' -print -quit)
vix run parent -- "$child"
```

La sortie du programme vérifiée sous Linux x86-64 était :

```console
$ vix run parent -- "$child"
Child received: two words
Child succeeded: true
```

La progression de la construction varie et peut apparaître séparément. Dans un projet neuf, l’artefact natif se trouve sous `.vix/build/<context>/backend/` ; le nom du contexte dépend de la configuration. L’enfant est sélectionné explicitement et `"two words"` lui parvient comme un seul argument. Sous Windows PowerShell, utilisez l’extension de l’exécutable et la recherche de chemin propres à cet environnement :

```powershell
vix build
$child = (Get-ChildItem .vix/build -Recurse -Filter child.exe | Select-Object -First 1).FullName
vix run parent -- $child
```

Cette procédure Windows suit les conventions publiées des cibles et de la CLI ; la sortie à l’exécution de cet exemple a été vérifiée sous Linux uniquement. Si plusieurs contextes de compilation existent, sélectionnez explicitement le bon artefact enfant. L’enfant peut se terminer avant que le parent appelle `wait()` ; l’[`ExitStatus`](/docs/reference/process/types/exitstatus/) obtenu permet toujours de distinguer son issue. Pour la communication par tubes, poursuivez avec les [flux standard et les tubes](/docs/domains/process/#streams-and-pipes).

L’absence du composant SDK dans la cible parent peut produire [`error[L1001]`](/docs/diagnostics/L1001/) à l’édition de liens. Ce diagnostic de la Toolchain est distinct d’une [`Error`](/docs/reference/standard/types/error/) Process retournée à l’exécution.

### Code source {#getting-started--source-code}

- [Process.hpp : handle du processus, attente, terminaison et transfert des tubes](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Process.hpp)
- [ProcessPosix.cpp : fournisseur Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp : fournisseur Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

### Documentation associée {#getting-started--related-documentation}

- [Présentation de Process](/docs/domains/process/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
- [Domaine Files](/docs/domains/files/)
- [Plateformes prises en charge](/docs/domains/process/#platform-security)
