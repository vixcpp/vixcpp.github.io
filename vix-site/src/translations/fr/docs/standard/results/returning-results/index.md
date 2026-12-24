## Result : Retourner des résultats {#returning-results}

Donnez à la fonction un type de retour qui exprime son contrat. Pour une quantité non négative, zéro est un `int` valide ; utiliser un nombre négatif comme sentinelle impose cette convention à chaque appelant. `Result<int>` transporte un véritable `int` en cas de réussite et une `Error` en cas d'échec.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

constexpr auto invalid = vix::ErrorIdentity::define<"example.quantity">(1);

vix::Result<int> parse_quantity(int value)
{
    if (value < 0)
    {
        return vix::Error(invalid, "quantity is negative");
    }
    return value;
}

vix::Result<int> double_quantity(int value)
{
    auto parsed = parse_quantity(value);
    if (!parsed)
    {
        return parsed.error();
    }
    return parsed.value() * 2;
}

int main()
{
    auto good = double_quantity(4);
    auto bad = double_quantity(-1);
    if (!good || bad || bad.error().identity() != invalid)
    {
        return 1;
    }
    return vix::print(good.value()) && vix::print(bad.error().message()) ? 0 : 2;
}
```

**Terminal**

```console
$ vix main.cpp
8
quantity is negative
```

La [commande d’exécution directe](/docs/toolchain/commands/run/) lance ce programme complet.

`parse_quantity()` retourne un entier ou une erreur. `double_quantity()` vérifie le premier résultat avant d'accéder à l'une des alternatives. Le programme affiche `8` pour le parcours réussi et le diagnostic pour l'échec. L'identité d'erreur traverse l'appel supplémentaire sans changement. Cet exemple introduit aussi la [propagation](/docs/standard/results/#error-propagation) ; commencez par la première fonction si vous découvrez Result.

### Autres types retournés {#returning-results--more-return-types}

Une chaîne, une structure personnalisée et un propriétaire uniquement déplaçable peuvent chacun être le `T` réussi. L'appelant emprunte les deux premiers et transfère le dernier.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

#include <memory>
#include <string>
#include <utility>

struct Record
{
    std::string name;
    int count;
};

vix::Result<std::string> label()
{
    return std::string("ready");
}

vix::Result<Record> record()
{
    return Record{"Ada", 3};
}

vix::Result<std::unique_ptr<int>> resource()
{
    return std::make_unique<int>(9);
}

int main()
{
    auto text = label();
    auto entry = record();
    auto pointer = resource();
    if (!text || !entry || !pointer)
    {
        return 1;
    }
    auto owned = pointer.take();
    return vix::print(text.value()) &&
           vix::print(entry.value().name, entry.value().count) &&
           vix::print(*owned) ? 0 : 2;
}
```

**Terminal**

```console
$ vix main.cpp
ready
Ada 3
9
```

### Choisir la valeur portée {#returning-results--choose-a-payload}

`Result<std::string>` possède la chaîne ; `Result<MyRecord>` possède une valeur personnalisée. Une classe propriétaire d'une ressource et déplaçable peut être retournée comme `Result<MyResource>` si sa construction satisfait les exigences. Un `std::unique_ptr<T>` est également un propriétaire explicite uniquement déplaçable. Un `std::string_view` emprunté peut être retourné, mais les caractères nécessitent une garantie de durée de vie distincte. Voir [propriété](/docs/standard/results/#ownership).

Les constructeurs de réussite acceptent exactement `const T&` et `T&&` ; ceux d'échec acceptent `const Error&` et `Error&&`. Une lvalue est généralement copiée, une rvalue peut être déplacée. `std::move` ne change que la catégorie de valeur ; c'est le constructeur choisi qui effectue le déplacement. `Result` n'a pas de fabrique comme `ok()` ou `failure()`. Retournez directement une `Error`, ou utilisez [`Result<void>::success()`](/docs/reference/standard/types/result-void/#success) sans valeur. Une construction peut lever si celle de `T` lève : Result ne convertit pas cette exception en Error.
