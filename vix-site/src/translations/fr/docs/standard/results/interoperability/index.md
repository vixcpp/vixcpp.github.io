## Result : Interopérabilité avec C++ {#interoperability}

<span id="interoperability--result-and-c-error-handling"></span>

[`Result<T>`](/docs/reference/standard/types/result/) est une interface C++20 dont le type d'échec est fixe : [`vix::Error`](/docs/reference/standard/types/error/). Préservez la signification de l'abstraction source lors d'un passage entre API ; il n'existe pas de conversion intégrée vers ou depuis les autres types de résultat.

| Interface C++ | Signification et adaptation |
| --- | --- |
| `std::optional<T>` | Présence facultative. Un optional vide peut être une *valeur réussie* si l'absence est normale ; créez une Error si l'absence est un échec contractuel. |
| `std::variant<A, B>` | Plusieurs alternatives choisies par l'application ; aucune identité d'échec Vix intégrée. |
| `std::unique_ptr<T>` | Un propriétaire uniquement déplaçable peut être une valeur réussie ; `take()` le transfère une fois. |
| `std::shared_ptr<T>` | Les copies partagent la ressource ; copier Result ne synchronise pas les mutations de cette ressource. |
| `std::string_view` | Les caractères empruntés exigent une durée de vie indépendante de Result. |
| `std::error_code` | Associez explicitement les codes utiles à des ErrorIdentity applicatives ; le texte diagnostique n'est pas une identité. |
| Exceptions C++ | N'interceptez qu'à une couche possédant une politique de traduction ou de récupération ; Result ne les intercepte pas. |
| `std::expected<T, E>` (C++23) | Type d'erreur générique et règles d'accès et d'affectation distinctes ; adaptez explicitement `E` et la consommation. |

[`std::expected::value()`](https://en.cppreference.com/cpp/utility/expected/value) n'a pas le même comportement d'accès invalide que Result ; ne supposez pas ces types interchangeables. Vix Standard n'impose pas C++23. Si une API tierce utilise de façon cohérente les exceptions ou `std::expected`, conserver ce contrat et adapter à une frontière précise peut être plus simple.

### La présence est un choix distinct {#interoperability--presence-is-a-separate-choice}

Ce programme complet traite un optional vide comme une réussite dans une API et comme un échec dans une autre. Les deux choix sont valides s'ils sont documentés.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

#include <optional>

constexpr auto missing = vix::ErrorIdentity::define<"example.optional">(1);

vix::Result<int> require_number(std::optional<int> number)
{
    if (!number)
    {
        return vix::Error(missing, "number is required");
    }
    return *number;
}

int main()
{
    vix::Result<std::optional<int>> absent = std::optional<int>{};
    auto required = require_number(std::nullopt);
    if (!absent || required || required.error().identity() != missing)
    {
        return 1;
    }
    return vix::print("optional payload present: ", absent.value().has_value()) &&
           vix::print("required number: ", required.error().message()) ? 0 : 2;
}
```

**Terminal**

```console
$ vix main.cpp
optional payload present:  false
required number:  number is required
```

La [commande d’exécution directe](/docs/toolchain/commands/run/) lance ce programme complet.

### Adapter une valeur facultative {#interoperability--adapt-an-optional-value}

```cpp
// Fragment: missing is an application-defined ErrorIdentity.
vix::Result<int> require_number(std::optional<int> number)
{
    if (!number)
    {
        return vix::Error(missing, "number is required");
    }
    return *number;
}
```

Cet extrait n'est pas un programme autonome ; il montre le choix sémantique. Pour une API où l'absence est normale, `Result<std::optional<int>>` pourrait au contraire retourner un optional vide comme réussite. Voir [réussite et échec](/docs/standard/results/#success-and-failure).
