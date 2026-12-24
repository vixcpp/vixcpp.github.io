## Valider une interface en ligne de commande {#validation}

La vue [`Arguments`](/docs/reference/standard/types/arguments/) donne accès aux chaînes fournies par l’utilisateur ; votre application décide de leur signification. Vérifiez le nombre avant un accès indexé, puis validez chaque option et opérande. Il s’agit de code applicatif ordinaire, pas d’une interface d’analyse d’options Vix.

**main.cpp**

```cpp
#include <vix/Args.hpp>
#include <vix/Print.hpp>

#include <string_view>

int main(int argc, char **argv)
{
    const auto arguments = vix::args(argc, argv);
    bool verbose = false;
    std::size_t files = 0;

    for (const std::string_view argument : arguments)
    {
        if (argument == "--verbose")
        {
            verbose = true;
        }
        else if (!argument.empty() && argument.front() == '-')
        {
            return vix::print("Unknown option:", argument) ? 2 : 1;
        }
        else
        {
            ++files;
        }
    }

    if (files == 0)
    {
        return vix::print("Usage: app [--verbose] FILE...") ? 2 : 1;
    }
    return vix::print("Files:", files, "Verbose:", verbose) ? 0 : 1;
}
```

```console
$ vix main.cpp -- --verbose first.txt second.txt
Files: 2 Verbose: true
$ vix main.cpp -- --unknown
Unknown option: --unknown
program exited with status 2
$ vix main.cpp
Usage: app [--verbose] FILE...
program exited with status 2
```

Exécutez `vix main.cpp -- --verbose first.txt second.txt` pour une demande portant sur deux fichiers. L’exemple compte les noms ; il n’ouvre aucun fichier. [Files](/docs/domains/files/) fournit les opérations sur fichiers. Si aucun opérande n’est présent, [Input](/docs/standard/input-output/#input) peut lire stdin pour une solution interactive, mais une CLI sans opérateur peut préférer une erreur d’utilisation.

Le code utilise les `std::string_view` empruntées seulement tant qu’`argv` est vivant. Si l’application diffère l’analyse ou le travail au-delà de cette durée de vie, copiez les chaînes nécessaires dans un stockage possédé. La [séparation des arguments de `vix run`](/docs/toolchain/commands/run/#program-arguments) détermine quels tokens atteignent l’exécutable du projet.
