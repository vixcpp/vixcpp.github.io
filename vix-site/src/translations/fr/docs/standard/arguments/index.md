# Arguments du programme

Le point d’entrée C++ d’un programme reçoit `argc` et `argv`. [`vix::args(argc, argv)`](/docs/reference/standard/functions/args/) les regroupe dans une vue [`Arguments`](/docs/reference/standard/types/arguments/). Le code peut ainsi compter les arguments fournis par l’utilisateur, y accéder par indice et les parcourir sous forme de `std::string_view`. Cette vue ne copie pas leurs octets et n’analyse pas la syntaxe des options.

**main.cpp**

```cpp
#include <vix/Args.hpp>
#include <vix/Print.hpp>

#include <string>

int main(int argc, char** argv)
{
    const auto arguments = vix::args(argc, argv);
    if (!vix::print(arguments.size()))
    {
        return 1;
    }
    for (auto argument : arguments)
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
$ vix main.cpp -- alpha 'two words' '' --release
4
[alpha]
[two words]
[]
[--release]
```

Le shell utilise les guillemets pour délimiter les arguments ; ces caractères ne font pas partie de `argv`. Le séparateur `--` marque la fin des options de la CLI Vix. Ici, `--release` est donc un argument du programme. Celui-ci reçoit les éléments dans leur ordre d’origine. [`vix run`](/docs/toolchain/commands/run/#program-arguments) utilise le même séparateur pour les exécutables des projets. L’exécution directe d’un fichier source peut nécessiter une compilation préalable ; la transcription ci-dessus provient d’une exécution utilisant le cache.

`program()` donne une vue sur `argv[0]`, tandis que `size()` ne compte que les entrées suivantes. Ainsi, dans un `main` ordinaire où `argc == 1`, `size() == 0` et `empty() == true`. `operator[](0)` désigne le premier argument fourni par l’utilisateur. `begin()` et `end()` ne parcourent que ces arguments. `Arguments::iterator` est un itérateur avant qui produit des vues sur des chaînes. Aucun traitement des options, des paires `name=value` ou des sous-commandes n’est intégré.

## Propriété et utilisation invalide

`Arguments` conserve les pointeurs `argc` et `argv` d’origine. Il ne possède ni le tableau d’arguments ni les chaînes. Leur stockage doit rester valide et inchangé tant que vous utilisez la vue ou un `std::string_view` qu’elle a renvoyé. Copier un `Arguments` copie la vue, pas les chaînes. Si un autre thread modifie `argv`, synchronisez cette modification avec les lectures.

Un `argc` négatif, un `argv` nul avec un `argc` positif, un indice au-delà de `size()` ou l’accès à une entrée nulle violent le contrat et provoquent la terminaison, aussi bien en compilation Debug qu’en compilation Release. `program()` renvoie une vue vide lorsque `argc == 0` ; la plage d’itération est alors vide. Ne validez pas les arguments en accédant à un indice hors limites : vérifiez d’abord `size()`.

## Code source

- [Args.hpp : vue empruntée sur les arguments et itérateur](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Args.hpp)

## Documentation associée

- [API `Arguments`](/docs/reference/standard/types/arguments/)
- [API `args()`](/docs/reference/standard/functions/args/)
- [Transmission des arguments avec `vix run`](/docs/toolchain/commands/run/#program-arguments)
- [Entrées et sorties](/docs/standard/input-output/)
- [Analyse technique de la vue empruntée Args](/engineering/research/args/)
