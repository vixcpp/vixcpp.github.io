## Result : Exceptions et types acceptés {#exceptions-and-types}

`Result` rend l'échec *opérationnel* explicite ; il n'abolit ni les exceptions C++, ni les diagnostics du compilateur, ni la terminaison du processus. Si une fonction lève avant de retourner son Result, aucun Result n'est produit. Si la copie ou le déplacement de `T` lève pendant la construction, celle-ci échoue par exception et non par une nouvelle `Error`. `take()` est `noexcept` seulement lorsque `T` se construit par déplacement sans exception ; sinon un déplacement qui lève laisse la valeur marquée consommée et ne peut pas être réessayé. Le constructeur de déplacement de Result est conditionnellement `noexcept` selon `std::variant<T, Error>`.

Le type Error possède une politique d'allocation distincte : l'épuisement des allocations diagnostiques contrôlées par Vix termine le processus au lieu de devenir une Error. Le travail effectué par l'appelant avant l'entrée dans une API Vix suit les règles C++ ordinaires. Ne promettez pas qu'une opération Result est universellement sans exception ou sans allocation.

### Déplacement qui lève {#exceptions-and-types--a-throwing-move}

Cet exemple exige les exceptions C++. Le premier déplacement lève avant qu'un Result existe. Le second lève pendant `take()` ; le Result indique toujours une réussite, mais sa valeur a été marquée consommée. Ne réessayez pas `take()`.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

#include <stdexcept>
#include <utility>

struct ThrowingMove
{
    static inline bool throw_now = false;
    ThrowingMove() = default;
    ThrowingMove(const ThrowingMove &) = delete;
    ThrowingMove(ThrowingMove &&)
    {
        if (throw_now)
        {
            throw std::runtime_error("move failed");
        }
    }
};

int main()
{
    ThrowingMove initial;
    ThrowingMove::throw_now = true;
    try
    {
        [[maybe_unused]] vix::Result<ThrowingMove> missing(std::move(initial));
    }
    catch (const std::runtime_error &)
    {
        if (!vix::print("construction threw"))
        {
            return 1;
        }
    }
    ThrowingMove::throw_now = false;
    vix::Result<ThrowingMove> result(ThrowingMove{});
    ThrowingMove::throw_now = true;
    try
    {
        [[maybe_unused]] ThrowingMove value = result.take();
    }
    catch (const std::runtime_error &)
    {
        return vix::print("take threw; outcome success: ", static_cast<bool>(result)) ? 0 : 2;
    }
    return 3;
}
```

**Terminal**

```console
$ vix main.cpp
construction threw
take threw; outcome success:  true
```

La [commande d’exécution directe](/docs/toolchain/commands/run/) lance ce programme complet.

### Exigences du type {#exceptions-and-types--type-requirements}

| `T` | Résultat dans Vix 3.0.2 |
| --- | --- |
| Scalaire, `std::string`, valeur personnalisée | Pris en charge si le constructeur choisi peut construire `T`. |
| Propriétaire uniquement déplaçable | Pris en charge par construction rvalue et déplacement ; la copie du Result est indisponible. |
| Type dont le déplacement peut lever | Construction possible si l'opération choisie est valide ; `take()` peut lever après avoir marqué consommé. |
| Référence, type qualifié cv, tableau, `Error` | Rejetés par `static_assert`. |
| `void` | Utiliser la spécialisation `Result<void>`. |
| Type ni copiable ni déplaçable | Ne supposez pas sa prise en charge : construction et transfert exigent une opération valide. |
| Type incomplet | N'instanciez pas un Result dont le stockage nécessite ce type avant sa définition complète. |

Un `T` copiable permet la copie d'un Result non consommé. Le constructeur de copie est défini par défaut ; il peut être indisponible ou lever selon `T`. Il n'existe ni affectation par copie ni affectation par déplacement. Cette règle évite de remplacer une alternative active par une affectation qui pourrait rompre l'invariant à deux états si une construction lève.

### Canaux d'échec distincts {#exceptions-and-types--different-failure-channels}

| Événement | Ce que l'appelant observe |
| --- | --- |
| La fonction retourne `Error` | `Result` échoué ; récupération selon son identité. |
| Le constructeur de `T` lève | Exception C++ si la compilation et l'appelant le permettent ; aucun Result retourné. |
| `value()`/`error()`/`take()` invalide | Violation de contrat ; terminaison du processus. |
| `Result<T>` interdit ou affectation supprimée | Diagnostic du compilateur ; pas de programme. |
| `main()` retourne une valeur non nulle | Code de sortie choisi par l'application. |

Le Standard stable compile aussi un contrôle de contrat Result avec les exceptions désactivées. Cela ne rend pas utilisable un `T` qui lève dans une telle compilation. Voir les [violations de contrat](/docs/standard/results/#contract-violations).
