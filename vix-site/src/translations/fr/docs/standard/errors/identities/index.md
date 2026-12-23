# Définir les identités d’erreur

Une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) associe une chaîne de domaine à un code numérique. Le domaine est un littéral statique non vide fourni au template [`define`](/docs/reference/standard/types/erroridentity/#define) `consteval` ; le code est une valeur `std::uint32_t` non nulle. Un domaine vide ou un code nul échoue à l’évaluation constante. La vue sur le domaine désigne un stockage statique et ne demande aucun propriétaire séparé.

**main.cpp**

```cpp
#include <vix/Error.hpp>
#include <vix/Print.hpp>

namespace record_error
{
    inline constexpr auto missing_name =
        vix::ErrorIdentity::define<"example.record">(1);
    inline constexpr auto invalid_count =
        vix::ErrorIdentity::define<"example.record">(2);
}

int main()
{
    const vix::Error failure(record_error::missing_name, "name is required");
    if (failure.identity() == record_error::missing_name)
    {
        return vix::print(failure.message()) ? 0 : 1;
    }
    return 2;
}
```

```console
$ vix main.cpp
name is required
```

La bibliothèque rassemble ses codes et compare l’identité complète. Le code `1` dans un autre domaine désigne une autre erreur. Documentez la signification et les conditions de déclenchement de chaque code dans l’API publique de votre bibliothèque. N’analysez pas le message pour décider d’une récupération.

Les [identités d’entrée](/docs/reference/standard/errors/) intégrées à Vix utilisent le domaine `vix.input`. Un domaine applicatif n’a pas à adopter ce préfixe. Vix n’attribue pas globalement les domaines ou les codes : l’auteur d’une bibliothèque doit choisir un domaine spécifique et maintenir sa table de codes entre versions. [`Error`](/docs/standard/errors/) ajoute une présentation et des [causes](/docs/standard/errors/context-and-causes/) sans changer l’identité.
