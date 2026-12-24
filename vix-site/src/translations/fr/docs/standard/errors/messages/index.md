## Messages d'erreur {#messages}

L'identité permet au code de choisir une réponse ; le message explique l'échec à une personne. [`message()`](/docs/reference/standard/types/error/#message) retourne une `std::string_view` empruntée. [`has_message()`](/docs/reference/standard/types/error/#has-message) vaut vrai **uniquement lorsque la chaîne stockée n'est pas vide**. Pour ce prédicat, une erreur construite avec `""` est équivalente à une erreur sans message.

**main.cpp**

```cpp
#include <vix/Error.hpp>
#include <vix/Print.hpp>

#include <string>

int main()
{
    constexpr auto rejected = vix::ErrorIdentity::define<"example.input">(1);
    const vix::Error bare(rejected);
    const vix::Error empty(rejected, "");
    const vix::Error detailed(rejected, "value is missing");
    const std::string summary = std::string("bare=") + (bare.has_message() ? "yes" : "no") +
                                " empty=" + (empty.has_message() ? "yes" : "no") +
                                " detailed=" + (detailed.has_message() ? "yes" : "no");
    if (!vix::print(summary)) return 1;
    return vix::print(detailed.message()) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
bare=no empty=no detailed=yes
value is missing
```

Les trois erreurs pourraient partager la même identité. Ne branchez pas sur le texte : une version ultérieure peut améliorer la formulation sans changer la signification de l'échec. La chaîne stockée ne bénéficie d'aucune validation UTF-8 ou localisation universelle. L'appelant décide du texte adapté à son public.

L'erreur possède le stockage du message. Copier une `std::string_view` ne copie pas ses caractères. Détruire, affecter ou déplacer l'`Error` propriétaire peut invalider une vue déjà obtenue. Copiez les caractères dans un `std::string` indépendant si le texte doit survivre à l'erreur. Voir [propriété et durée de vie](/docs/standard/errors/#ownership-and-lifetime).
