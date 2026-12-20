# Premiers pas

Cet exemple exécute une seconde instance de son propre exécutable avec l’argument `--child`. Le programme lancé reste ainsi sous le contrôle du projet, sans dépendre d’un utilitaire de shell particulier. L’enfant hérite par défaut des flux standard du parent ; les deux lignes apparaissent donc dans le même terminal.

Enregistrez le programme sous `main.cpp` dans un répertoire de travail vide :

**main.cpp**

```cpp
#include <vix/Args.hpp>
#include <vix/Print.hpp>
#include <vix/files/Path.hpp>
#include <vix/process/ProcessDomain.hpp>
#include <utility>

int main(int argc, char** argv)
{
    auto arguments = vix::args(argc, argv);
    if (!arguments.empty() && arguments[0] == "--child")
    {
        return vix::print("Hello from child") ? 0 : 1;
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
    auto started = vix::process::spawn(std::move(spec));
    if (!started)
    {
        return 5;
    }
    auto child = started.take();
    auto observed = child.wait();
    if (!observed)
    {
        return 6;
    }
    return vix::print("child succeeded:", observed.value().succeeded()) ? 0 : 7;
}
```

```console
$ vix main.cpp
Hello from child
child succeeded: true
```

La CLI installée fournit le composant SDK Process lors de l’exécution directe d’un fichier source. Sur Linux x86-64, la commande s’est terminée avec le code 0 et a affiché les deux lignes montrées ; une exécution sans cache peut aussi afficher la progression de la compilation sur stderr. Un projet natif sélectionne plutôt `Process` au moyen de [`[targets.sdk]`](/docs/toolchain/manifests/vix-toml/#field-targets-sdk), comme le montre l’exemple à deux cibles ci-dessous.

`Executable::path()` accepte un [`files::Path`](/docs/reference/files/types/path/) non vide, mais ne vérifie pas le système de fichiers. `ProcessSpec` possède les chaînes des arguments. `spawn()` confirme le lancement natif ; l’enfant peut encore échouer par la suite. `wait()` bloque jusqu’à la terminaison et retourne un [`ExitStatus`](/docs/reference/process/types/exitstatus/). La vérification finale par `succeeded()` décide de l’issue de l’enfant, distincte de la réussite de l’attente. L’enfant peut se terminer avant le retour de `spawn()` ; son handle permet toujours l’observation.

L’exemple utilise `argv[0]` parce qu’il relance l’exécutable du projet en cours. Les programmes qui reçoivent un chemin d’exécutable non fiable doivent le valider et le sélectionner selon leur propre politique. Le code source et la transcription ont été testés avec la CLI installée ; les encodages d’arguments des autres plateformes nécessitent des vérifications propres à leurs fournisseurs.

## Deux cibles exécutables

Le parent et l’enfant peuvent aussi être des programmes distincts. Ce projet natif construit les deux cibles. Le parent trouve `child` à côté de son propre exécutable, lui transmet un argument contenant un espace, puis attend sa sortie. L’enfant affiche l’argument effectivement reçu.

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
#include <filesystem>
#include <utility>
#include <vix/Print.hpp>
#include <vix/files/Path.hpp>
#include <vix/process/ProcessDomain.hpp>

int main(int argc, char** argv)
{
    auto sibling = std::filesystem::path(argv[0]).parent_path() / "child";
    auto path = vix::files::Path::from_utf8(sibling.string());
    if (!path)
    {
        return 1;
    }
    auto executable = vix::process::Executable::path(path.take());
    if (!executable)
    {
        return 2;
    }
    vix::process::ProcessSpec spec(executable.take());
    if (!spec.add_argument("two words"))
    {
        return 3;
    }
    auto started = vix::process::spawn(std::move(spec));
    if (!started)
    {
        return 4;
    }
    auto child = started.take();
    auto status = child.wait();
    if (!status)
    {
        return 5;
    }
    return vix::print("Child succeeded:", status.value().succeeded()) ? 0 : 6;
}
```

```console
$ vix build --quiet
$ vix run parent --quiet --diagnostics=off
Child received: two words
Child succeeded: true
```

Le composant SDK `Process` n’est lié qu’à `parent`, qui utilise l’API Process. `vix build` construit les deux cibles exécutables. L’exemple suppose que la construction native place ces exécutables ensemble, comme l’a fait la CLI testée. Si une cible est déplacée ou empaquetée séparément, sélectionnez explicitement son chemin réel. L’enfant et le parent partagent le terminal parce que stdin, stdout et stderr sont hérités par défaut. La réussite de `spawn()` signifie que le système d’exploitation a accepté le lancement ; les vérifications distinctes de `wait()` et de `succeeded()` établissent le résultat observé.

Omettre la déclaration SDK `Process` dans la cible parent tout en appelant cette API peut produire [`error[L1001]`](/docs/diagnostics/L1001/) pour un symbole Vix non résolu à l’édition de liens. Inclure un en-tête n’ajoute pas les bibliothèques natives requises à la cible du projet. Ce diagnostic du Toolchain est distinct d’une `Error` retournée par `spawn()` à l’exécution.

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
