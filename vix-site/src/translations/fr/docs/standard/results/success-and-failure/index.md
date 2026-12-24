## Result : Réussite et échec {#success-and-failure}

La valeur retournée n'est pas un indicateur d'état. `false`, zéro, une chaîne ou un conteneur vide, un pointeur nul et un `std::optional` vide peuvent tous être des *valeurs réussies*. Seule la [conversion booléenne de `Result<T>`](/docs/reference/standard/types/result/#operator-bool) indique si l'opération a réussi.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

#include <optional>
#include <string>
#include <vector>

constexpr auto unavailable = vix::ErrorIdentity::define<"example.result">(1);

int main()
{
    vix::Result<bool> flag = false;
    vix::Result<int> zero = 0;
    vix::Result<std::string> text = std::string{};
    vix::Result<std::vector<int>> items = std::vector<int>{};
    vix::Result<std::optional<int>> missing = std::optional<int>{};
    vix::Result<int *> pointer = static_cast<int *>(nullptr);
    vix::Result<int> failed = vix::Error(unavailable);
    if (!vix::print("flag: ", static_cast<bool>(flag), ", value: ", flag.value()) ||
        !vix::print("zero: ", static_cast<bool>(zero), ", value: ", zero.value()) ||
        !vix::print("empty payloads: ", static_cast<bool>(text) && static_cast<bool>(items) && static_cast<bool>(missing) && static_cast<bool>(pointer)) ||
        !vix::print("failure: ", static_cast<bool>(failed)))
    {
        return 1;
    }
    return 0;
}
```

**Terminal**

```console
$ vix main.cpp
flag:  true , value:  false
zero:  true , value:  0
empty payloads:  true
failure:  false
```

La [commande d’exécution directe](/docs/toolchain/commands/run/) lance ce programme complet.

L'état de `flag` affiché est vrai alors que sa valeur est fausse. Les valeurs vides sont des réussites parce que leur `Result` contient une valeur, même si elle est vide ou nulle. `failed` contient une [`Error`](/docs/reference/standard/types/error/) et se convertit donc en faux. N'utilisez pas la valeur comme substitut de l'état du résultat.

### Construire chaque alternative {#success-and-failure--construct-each-alternative}

Un `T` construit une réussite par copie depuis une lvalue ou par déplacement depuis une rvalue. Une `Error` construit un échec de la même manière. Ces constructeurs sont *implicites* : une fonction retournant `Result<int>` peut écrire `return 12;` ou `return vix::Error(identity);`. L'identité d'échec est fournie par [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) ; comparez les identités, pas les messages de diagnostic.

Après vérification d'un état vrai, [`value()`](/docs/reference/standard/types/result/#value) emprunte la valeur ou [`take()`](/docs/reference/standard/types/result/#take) la transfère. Après un état faux, [`error()`](/docs/reference/standard/types/result/#error) accède à l'erreur. Accéder à l'autre alternative est une [violation de contrat](/docs/standard/results/#contract-violations), pas un nouvel échec opérationnel. Pour une fonction retournant les deux alternatives, poursuivez avec [retourner des résultats](/docs/standard/results/#returning-results).
