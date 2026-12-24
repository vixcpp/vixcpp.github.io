## Result : Propriété et durée de vie {#ownership}

Un [`Result<T>`](/docs/reference/standard/types/result/) possède directement son `T` ou son [`Error`](/docs/reference/standard/types/error/) actif. Il détruit cet objet à sa propre destruction. Cela ne signifie pas qu'il possède toutes les ressources auxquelles `T` fait référence.

```text
Result<std::string>      → possède la chaîne et ses caractères
Result<std::string_view> → possède la vue ; les caractères appartiennent ailleurs
Result<int*>             → possède une valeur pointeur ; le pointee relève d'un autre contrat
Result<unique_ptr<int>>  → possède un propriétaire qui libère son pointee
```

Pour `Result<int>`, l'entier est stocké directement. Pour `Result<std::string>`, la chaîne gère ses caractères. Un `Result<std::string_view>` peut devenir pendant si les caractères disparaissent alors que le Result existe encore : Result ne sécurise pas la mémoire empruntée. Un pointeur nul dans un Result réussi reste une valeur réussie. Un type RAII personnalisé suit ses propres règles de destruction et de déplacement.

<span id="ownership--owning-and-consuming-a-result"></span>
<span id="ownership--borrow-or-transfer"></span>

### Transférer une ressource {#ownership--transfer-a-resource}

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

#include <memory>

vix::Result<std::unique_ptr<int>> make_number()
{
    return std::make_unique<int>(42);
}

int main()
{
    auto result = make_number();
    if (!result)
    {
        return 1;
    }
    auto number = result.take();
    return vix::print(*number) && vix::print("outcome remains success: ", static_cast<bool>(result)) ? 0 : 2;
}
```

**Terminal**

```console
$ vix main.cpp
42
outcome remains success:  true
```

La [commande d’exécution directe](/docs/toolchain/commands/run/) lance ce programme complet.

Avant `take()`, le Result possède le `unique_ptr`. Après `take()`, `number` le possède. Le Result indique toujours une réussite, mais sa valeur stockée n'est plus accessible par Result. La destruction de `number` libère l'entier. Une référence issue de `value()` est empruntée : elle cesse d'être valide lorsque l'objet contenu est détruit, et son contenu peut avoir changé après déplacement ou consommation. Ne retournez jamais une référence vers la valeur d'un Result local.

### Les données empruntées exigent une durée de vie distincte {#ownership--borrowed-data-needs-a-separate-lifetime}

```cpp
// Incorrect: the returned view points into a destroyed local string.
vix::Result<std::string_view> dangling()
{
    std::string local = "temporary";
    return std::string_view(local);
}
```

Cet extrait est volontairement **incorrect** et ne doit pas être exécuté. Retournez `Result<std::string>` si la fonction doit posséder les caractères, ou documentez et respectez la durée de vie d'un buffer externe. Voir [déplacement et consommation](/docs/standard/results/#moving-and-consuming) pour distinguer l'indicateur de consommation du Result et une valeur déplacée.

### Contraintes de copie et de déplacement {#ownership--copy-and-move-constraints}

La construction par copie est possible seulement si la valeur active est copiable ; un `Result<std::unique_ptr<int>>` peut être déplacé, mais pas copié. Les affectations par copie et déplacement sont supprimées. Le [guide de déplacement et consommation](/docs/standard/results/#moving-and-consuming) explique comment une copie obtient son propre état de consommation et comment une valeur déplacée suit les règles de son type.
