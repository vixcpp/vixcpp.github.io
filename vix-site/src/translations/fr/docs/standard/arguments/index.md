# Arguments du programme

C++ fournit `argc` et `argv` à `main`. [`vix::args(argc, argv)`](/docs/reference/standard/functions/args/) les enveloppe dans une vue [`Arguments`](/docs/reference/standard/types/arguments/) empruntée. `program()` expose `argv[0]` lorsqu’il existe. `size()` compte uniquement les arguments utilisateur : le cas ordinaire `argc == 1` donne donc une taille nulle. `operator[](0)` sélectionne le premier argument utilisateur. [`Arguments::iterator`](/docs/reference/standard/types/arguments-iterator/) parcourt ces mêmes arguments comme des `std::string_view`.

**main.cpp**

```cpp
#include <vix/Args.hpp>
#include <vix/Print.hpp>

#include <string>

int main(int argc, char **argv)
{
    const auto arguments = vix::args(argc, argv);
    if (!vix::print("arguments", arguments.size()))
    {
        return 1;
    }
    for (const auto argument : arguments)
    {
        if (!vix::print(std::string("[") + std::string(argument) + "]"))
        {
            return 1;
        }
    }
    return 0;
}
```

```console
$ vix main.cpp -- alpha "two words" ""
arguments 3
[alpha]
[two words]
[]
```

Exécutez `vix main.cpp -- alpha "two words"` pour transmettre deux arguments utilisateur lors de l’exécution directe d’une source. Pour un projet natif, [`vix run`](/docs/toolchain/commands/run/#program-arguments) utilise aussi `--` pour séparer les options du Toolchain des arguments du programme. Le shell rassemble le texte entre guillemets en un seul argument ; les guillemets ne font pas partie de la chaîne obtenue. Un argument cité explicitement mais vide reste un argument.

## Une vue empruntée

`Arguments` stocke les métadonnées et pointeurs d’origine. Il n’analyse ni ne copie les chaînes des arguments. Une copie d’`Arguments` est une autre vue du même stockage, et les vues de chaînes retournées l’empruntent aussi. Gardez `argv` et ses chaînes terminées par zéro valides pendant toute la durée de vie de ces vues. Synchronisez les modifications externes de ce stockage avec les lecteurs.

Un `argc` négatif, un `argv` nul avec `argc` positif, une entrée nulle accédée, un indice hors limites ou le déréférencement d’un itérateur invalide viole le contrat et termine en Debug comme en Release. `program()` retourne une vue vide si `argc == 0`, et la plage des itérateurs est vide. Vérifiez `size()` avant un accès indexé. Le Standard ne fournit actuellement aucun analyseur général d’options ou de sous-commandes ; le [guide de validation](/docs/standard/arguments/#validation) montre une analyse propre à l’application sans prétendre définir une nouvelle API Vix.
