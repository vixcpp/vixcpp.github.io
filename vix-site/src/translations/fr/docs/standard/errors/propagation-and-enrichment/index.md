## Propagation et enrichissement {#propagation-and-enrichment}

Supposons qu'un analyseur signale `example.parse:1` et qu'un chargeur de configuration l'appelle. Quatre décisions sont possibles :

| Décision | Identité visible | Informations sous-jacentes |
| --- | --- | --- |
| Propager sans changement | Identité de l'analyseur | L'erreur d'origine reste l'échec retourné. |
| Enrichir | Identité de l'analyseur | Ajouter `field=limit` sans créer une nouvelle sorte d'erreur. |
| Traduire avec une cause | Identité de configuration | Conserver l'erreur de l'analyseur comme cause directe. |
| Récupérer localement | Aucun échec retourné | Utiliser une valeur par défaut documentée ou une autre voie valide. |

Le programme suivant choisit la traduction. Il montre d'abord un entier valide, puis un entier invalide. [`Result<int>`](/docs/reference/standard/types/result/) contient la valeur ou une `Error`. Le chargeur teste l'alternative d'échec avant d'appeler [`error()`](/docs/reference/standard/types/result/#error).

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

#include <charconv>
#include <string>
#include <string_view>
#include <system_error>

constexpr auto invalid_number = vix::ErrorIdentity::define<"example.parse">(1);
constexpr auto invalid_config = vix::ErrorIdentity::define<"example.config">(1);

vix::Result<int> parse_limit(std::string_view text)
{
    int value = 0;
    const auto parsed = std::from_chars(text.data(), text.data() + text.size(), value);
    if (parsed.ec != std::errc{} || parsed.ptr != text.data() + text.size())
    {
        return vix::Error(invalid_number, "not an integer");
    }
    return value;
}

vix::Result<int> load_limit(std::string_view text)
{
    auto parsed = parse_limit(text);
    if (!parsed)
    {
        return vix::Error(invalid_config, "invalid configuration", parsed.error().with_context({"field", "limit"}));
    }
    return parsed.take();
}

int main()
{
    auto good = load_limit("12");
    auto bad = load_limit("many");
    if (!good || bad || !bad.error().has_cause()) return 2;
    if (!vix::print(std::string("limit=") + std::to_string(good.value()))) return 1;
    if (!vix::print(std::string(bad.error().message()))) return 1;
    return vix::print(std::string(bad.error().cause()->message())) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
limit=12
invalid configuration
not an integer
```

L'identité externe est `example.config:1`, tandis que la cause conserve `example.parse:1` et le contexte `field=limit`. Le programme affiche leurs messages, pas un diagnostic fictif du Toolchain. Si le contrat public du chargeur exposait déjà les erreurs de l'analyseur, il pourrait écrire `return parsed.error();` : cela copierait l'erreur sans changer son identité. Un chemin de déplacement valide peut éviter de copier certaines chaînes d'une erreur plus volumineuse, sans changer la sémantique. Une récupération retournerait une valeur réussie et n'est adaptée que si l'application dispose d'un repli correct.

```text
parse_limit("many") → Error(example.parse:1)
                     → ajout de field=limit
load_limit("many")  → Error(example.config:1, cause=erreur de l'analyseur)
```

`identity()` ne parcourt jamais la chaîne. Pour trouver l'identité de l'analyseur, l'appelant suit explicitement [`cause()`](/docs/reference/standard/types/error/#cause) en conservant l'erreur propriétaire. Voir [le signalement](/docs/standard/errors/#reporting).
