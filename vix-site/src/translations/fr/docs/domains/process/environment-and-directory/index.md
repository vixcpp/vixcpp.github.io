## Environnement et répertoire de travail {#environment-and-directory}

[`Environment::inherit()`](/docs/reference/process/types/environment/#inherit) part de l’environnement du parent capturé lors de la préparation de l’enfant pour `spawn()`. [`Environment::empty()`](/docs/reference/process/types/environment/#empty) ne reprend aucune variable héritée. [`with(name, value)`](/docs/reference/process/types/environment/#with) et [`without(name)`](/docs/reference/process/types/environment/#without) retournent de nouvelles configurations ; elles ne modifient ni l’original ni le processus parent. L’UTF-8 invalide, un caractère NUL incorporé, un nom vide ou le signe `=` dans un nom sont rejetés. Les valeurs vides sont valides. La comparaison des noms est sensible à la casse sur POSIX et insensible à la casse sur Windows. Un environnement vide supprime également le `PATH` hérité : rechercher un exécutable par son nom exige alors un `PATH` explicite et utilisable.

[`set_working_directory()`](/docs/reference/process/types/processspec/#set-working-directory) stocke un chemin Files non vide. Le fournisseur le vérifie et l’applique pendant `spawn()`, pas au retour de la méthode de configuration. Un répertoire relatif est résolu depuis le contexte de lancement du parent ; après le démarrage de l’enfant, ses ouvertures relatives de fichiers utilisent le répertoire de travail configuré. Le répertoire de travail du parent ne change pas. Le répertoire contenant l’exécutable ne devient pas par défaut celui de l’enfant.

Pour un `ProcessSpec` déjà construit, ces deux réglages peuvent être appliqués indépendamment. Ce fragment remplace l’environnement de l’enfant par une seule variable ; celui du parent reste inchangé :

```cpp
auto environment = vix::process::Environment::empty().with("MESSAGE", "sample");
if (!environment)
{
    return;
}
spec.set_environment(environment.take());

auto directory = vix::files::Path::from_utf8("work-area");
if (!directory)
{
    return;
}
auto configured = spec.set_working_directory(directory.take());
if (!configured)
{
    return;
}
```

Le répertoire doit exister lorsque `spawn()` l’applique. Une méthode de configuration qui réussit ne fait que stocker le chemin demandé ; elle ne vérifie pas l’environnement de lancement de l’enfant.

Construisez ce projet natif avec [`vix build`](/docs/toolchain/commands/build/) et lancez-le avec [`vix run`](/docs/toolchain/commands/run/). Son [`vix.toml`](/docs/toolchain/manifests/vix-toml/) sélectionne le composant SDK Process. Le programme suivant lance une seconde instance de lui-même pour montrer les limites de deux arguments, un environnement contrôlé, un répertoire de travail propre à l’enfant et une sortie standard reliée à un tube. Il ne crée que le répertoire local `work-area`. Dans l’enfant, les appels `std::getenv` et `std::filesystem` sont des fonctions C++ ordinaires servant à examiner ce qu’il a reçu.

```text
process-io/
├── vix.toml
└── src/
    └── main.cpp
```

**vix.toml**

```toml
format = 1

[project]
name = "process-io"

[[targets]]
name = "process-io"
kind = "executable"
sources = ["src/main.cpp"]

[targets.sdk]
private = ["Process"]
```

**src/main.cpp**

```cpp
#include <array>
#include <cstddef>
#include <cstdlib>
#include <filesystem>
#include <span>
#include <string>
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
        const char* message = std::getenv("MESSAGE");
        if (arguments.size() != 3 || message == nullptr)
        {
            return 1;
        }
        std::string line = "arg0=[" + std::string(arguments[1]) + "] arg1=[" +
            std::string(arguments[2]) + "] env=" + message + " cwd=" +
            std::filesystem::current_path().filename().string();
        return vix::print(line) ? 0 : 2;
    }

    std::filesystem::create_directories("work-area");
    auto executable_path = std::filesystem::absolute(argv[0]).string();
    auto path = vix::files::Path::from_utf8(executable_path);
    if (!path)
    {
        return 3;
    }
    auto executable = vix::process::Executable::path(path.take());
    if (!executable)
    {
        return 4;
    }
    vix::process::ProcessSpec spec(executable.take());
    if (!spec.add_argument("--child") || !spec.add_argument("two words") ||
        !spec.add_argument(""))
    {
        return 5;
    }
    auto environment = vix::process::Environment::empty().with("MESSAGE", "sample");
    if (!environment)
    {
        return 6;
    }
    spec.set_environment(environment.take());
    auto directory = vix::files::Path::from_utf8("work-area");
    if (!directory || !spec.set_working_directory(directory.take()))
    {
        return 7;
    }
    spec.set_stdout(vix::process::StandardOutput::pipe());
    auto started = vix::process::spawn(std::move(spec));
    if (!started)
    {
        return 8;
    }
    auto child = started.take();
    auto received = child.take_stdout();
    if (!received)
    {
        (void)child.terminate();
        (void)child.wait();
        return 9;
    }
    auto output = received.take();
    std::string text;
    std::array<std::byte, 128> bytes{};
    for (;;)
    {
        auto read = output.read_some(bytes);
        if (!read)
        {
            (void)child.terminate();
            (void)child.wait();
            return 10;
        }
        if (read.value() == 0)
        {
            break;
        }
        text.append(reinterpret_cast<const char*>(bytes.data()), read.value());
    }
    if (!output.close())
    {
        (void)child.wait();
        return 11;
    }
    auto status = child.wait();
    if (!status || !status.value().succeeded())
    {
        return 12;
    }
    if (!text.empty() && text.back() == '\n')
    {
        text.pop_back();
    }
    return vix::print(text) ? 0 : 13;
}
```

```console
$ vix build --quiet
$ vix run process-io --quiet --diagnostics=off
arg0=[two words] arg1=[] env=sample cwd=work-area
```

Le parent lit jusqu’à la fin de flux, puis attend. L’unique petite sortie est limitée par l’exemple ; un seul tube suffit donc. `Process::take_stdout()` transfère une fois l’extrémité de lecture du parent ; `read_some()` retourne des octets, pas un enregistrement texte. L’exemple convertit ces octets UTF-8 connus en texte et retire le saut de ligne de l’enfant avant l’affichage. Une sortie binaire générale exige un traitement orienté octets et une limite de taille définie par l’application.

L’exemple utilise `std::filesystem::absolute(argv[0]).string()` pour se relancer après avoir modifié le répertoire de travail de l’enfant. Cette conversion de chemin a été validée sur Linux x86-64. D’autres plateformes peuvent nécessiter une conversion du chemin de l’exécutable en UTF-8 adaptée. Les variables d’environnement peuvent contenir des secrets ; choisissez consciemment ce que l’enfant hérite et évitez d’afficher des valeurs sensibles.

### Code source {#environment-and-directory--source-code}

- [Process.hpp : handle du processus, attente, terminaison et transfert des tubes](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Process.hpp)
- [ProcessPosix.cpp : fournisseur Linux, macOS et Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp : fournisseur Windows](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

### Documentation associée {#environment-and-directory--related-documentation}

- [Présentation de Process](/docs/domains/process/)
- [Référence API de Process](/docs/reference/process/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
- [Domaine Files](/docs/domains/files/)
- [Plateformes prises en charge](/docs/domains/process/#platform-security)
