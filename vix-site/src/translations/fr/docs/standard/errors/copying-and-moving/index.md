## Copier et déplacer les erreurs {#copying-and-moving}

`Error` se construit par copie ou déplacement et s'affecte par copie ou déplacement. Son constructeur et son opérateur d'affectation par déplacement sont déclarés `noexcept` ; les opérations de copie ne le sont pas. Contrairement à [`Result<T>`](/docs/reference/standard/types/result/), `Error` prend en charge l'affectation.

**main.cpp**

```cpp
#include <vix/Error.hpp>
#include <vix/Print.hpp>

#include <string>
#include <utility>

int main()
{
    constexpr auto low = vix::ErrorIdentity::define<"example.low">(1);
    constexpr auto high = vix::ErrorIdentity::define<"example.high">(1);
    vix::Error first(high, "first", vix::Error(low, "root"));
    first = std::move(first).with_context({"step", "one"});
    vix::Error second = first;
    second = std::move(second).with_context({"step", "two"});
    if (first.contexts().size() != 1 || second.contexts().size() != 2 || first.cause() != second.cause()) return 2;
    vix::Error assigned(high);
    assigned = second;
    if (assigned.contexts().size() != 2 || assigned.cause() != second.cause()) return 3;
    return vix::print(std::string("first=") + std::to_string(first.contexts().size()) +
                      " second=" + std::to_string(second.contexts().size())) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
first=1 second=2
```

`second` commence comme copie de `first` : les deux possèdent la même identité, le même message et un contexte égal. L'ajout à `second` laisse une seule entrée dans `first`. L'égalité observée des pointeurs confirme le partage de la cause dans cette implémentation, mais l'appelant doit s'appuyer sur le contrat public de propriété et de durée de vie plutôt que sur l'identité des pointeurs. L'affectation par copie donne deux contextes à `assigned`. La copie duplique les chaînes de message et de contexte ; elle conserve une propriété partagée de la cause immuable au lieu de copier profondément toute la chaîne.

Le déplacement transfère les ressources disponibles à une autre `Error` ; ne supposez pas que chaque chaîne déplacée devient vide. L'objet déplacé peut encore être détruit et recevoir une nouvelle `Error`, mais ne lisez pas son contenu de diagnostic comme s'il était resté identique. Toute vue obtenue avant une affectation ou un déplacement peut être invalidée. Copier un `Context` copie aussi ses deux chaînes.

La construction et l'affectation par copie peuvent allouer. Les allocations contrôlées par Vix qui échouent avec `std::bad_alloc` terminent le processus ; la construction des arguments par l'appelant et les autres exceptions suivent leurs propres règles. Voir [mémoire et performances](/docs/standard/errors/#memory-and-performance) et [les membres spéciaux](/docs/reference/standard/types/error/#copy-move).
