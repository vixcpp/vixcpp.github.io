# Contexte et causes

Un échec de bas niveau peut souvent être retourné tel quel. Ajoutez un [`Error::Context`](/docs/reference/standard/types/error-context/) lorsqu’un fait clé/valeur aide au diagnostic, par exemple le nom d’un champ. Créez une nouvelle [`Error`](/docs/reference/standard/types/error/) avec une cause lorsqu’une couche supérieure a besoin de sa *propre* identité tout en conservant la raison initiale.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

#include <charconv>
#include <string_view>
#include <system_error>

constexpr auto invalid_number =
    vix::ErrorIdentity::define<"example.parse">(1);
constexpr auto invalid_configuration =
    vix::ErrorIdentity::define<"example.config">(1);

vix::Result<int> parse_limit(std::string_view text)
{
    int value = 0;
    const auto parsed = std::from_chars(text.data(), text.data() + text.size(), value);
    if (parsed.ec != std::errc{} || parsed.ptr != text.data() + text.size())
    {
        return vix::Error(invalid_number, "limit is not an integer");
    }
    return value;
}

vix::Result<int> load_limit(std::string_view field)
{
    auto parsed = parse_limit(field);
    if (!parsed)
    {
        return vix::Error(invalid_configuration, "invalid configuration",
                          parsed.error().with_context({"field", "limit"}));
    }
    return parsed.take();
}

int main()
{
    auto accepted = load_limit("12");
    if (!accepted || !vix::print(accepted.value()))
    {
        return 1;
    }
    auto rejected = load_limit("many");
    if (rejected)
    {
        return 2;
    }
    const vix::Error &error = rejected.error();
    if (error.identity() != invalid_configuration || !error.has_cause())
    {
        return 3;
    }
    return vix::print(error.message(), error.cause()->message()) ? 0 : 1;
}
```

```console
$ vix main.cpp
12
invalid configuration limit is not an integer
```

L’analyseur identifie l’échec syntaxique ; la couche de configuration donne à l’application une identité de configuration et conserve l’échec de l’analyseur comme cause. La dernière couche peut présenter les deux explications. Aucun fichier source n’est nécessaire ici : le texte représente un champ déjà lu par l’application. Une véritable opération sur fichier relève de [Files](/docs/domains/files/), qui possède son propre contrat d’erreur.

[`with_context() const &`](/docs/reference/standard/types/error/#with-context) produit une copie enrichie ; `with_context() &&` enrichit une rvalue. La lvalue d’origine reste inchangée. Les chaînes du contexte et du message sont possédées, mais les vues retournées par `message()` et `contexts()` sont empruntées. Un pointeur de cause est valide uniquement tant que l’erreur qui le contient existe. Les copies partagent une cause immuable ; ajouter du contexte peut allouer et copier des chaînes. Ne conservez pas une vue après destruction ou modification de son propriétaire.

Utilisez la propagation directe lorsque l’identité de la couche inférieure suffit déjà à l’appelant. Voir la [propagation des résultats](/docs/standard/results/error-propagation/) et les [constructeurs Error](/docs/reference/standard/types/error/#construction) exacts.
