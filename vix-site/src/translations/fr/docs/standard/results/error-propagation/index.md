# Propager une erreur et récupérer

Un [`Result<T>`](/docs/reference/standard/types/result/) en échec est une valeur. L’appelant peut traiter son [`Error`](/docs/reference/standard/types/error/), transmettre cette erreur à son propre appelant ou la traduire en une identité de niveau supérieur. Ce choix appartient à la couche qui comprend la signification de l’échec.

Par exemple, une bibliothèque de traitement de données peut rejeter un enregistrement invalide, tandis qu’une application en ligne de commande décide de l’ignorer ou de s’arrêter. Retourner l’erreur d’origine préserve son identité. Ajoutez une [cause](/docs/standard/errors/context-and-causes/) lorsqu’une autre couche a besoin d’une autre identité ; n’ajoutez pas une cause pour répéter le même message.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

#include <string_view>

constexpr auto missing_field =
    vix::ErrorIdentity::define<"example.record">(1);

vix::Result<std::string_view> require_name(std::string_view name)
{
    if (name.empty())
    {
        return vix::Error(missing_field, "name is missing");
    }
    return name;
}

vix::Result<void> validate_record(std::string_view name)
{
    auto checked = require_name(name);
    if (!checked)
    {
        return checked.error().with_context({"field", "name"});
    }
    return vix::Result<void>::success();
}

int main()
{
    auto accepted = validate_record("Ada");
    if (!accepted || !vix::print("Record accepted"))
    {
        return 1;
    }
    auto rejected = validate_record("");
    if (!rejected && rejected.error().identity() == missing_field)
    {
        return vix::print("Provide a name") ? 0 : 1;
    }
    return 2;
}
```

```console
$ vix main.cpp
Record accepted
Provide a name
```

La valeur `std::string_view` emprunte son entrée ; l’appelant doit conserver les caractères d’origine. L’erreur possède en revanche son message et son contexte. Un `Result<void>` en échec a une erreur mais aucun accesseur de valeur. L’exemple récupère en comparant l’identité complète, pas le message.

Il n’existe ni macro `try`, ni `map`, ni `and_then` intégrés au `Result` de Vix 3.0.2. Écrivez des vérifications explicites ou définissez un auxiliaire avec ses propres règles de propriété documentées. Une exception C++ issue du code appelé n’est pas automatiquement convertie en erreur Vix. Un accès invalide au résultat viole le contrat et termine le programme : ce n’est pas une autre erreur récupérable. Voir les [mécanismes d’échec](/docs/standard/errors/) et la [référence Result](/docs/reference/standard/types/result/).
