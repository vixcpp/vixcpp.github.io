## Identités d'erreur {#identities}

Une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) associe une chaîne de domaine à un code `std::uint32_t` non nul. Le code a un sens **dans** son domaine : le code `1` de `example.config` diffère du code `1` de `example.files`. Le domaine est un littéral connu à la compilation et l'identité conserve une vue vers un stockage valable pendant toute la durée du programme.

```text
ErrorIdentity
├── domaine : "example.config"
└── code :    1
```

[`define<Domain>(code)`](/docs/reference/standard/types/erroridentity/#define) est `consteval` : un code connu seulement à l'exécution ne peut pas définir une identité. Un littéral vide ou un code devenu nul après conversion en `std::uint32_t` est refusé à la compilation. L'API ne vérifie pas d'autre grammaire du domaine. Un NUL intégré reste dans la vue ; évitez-le dans les noms publiés, car les traitements textuels peuvent l'interpréter autrement. Les conversions des entiers négatifs ou hors plage suivent les règles C++ avant le test de zéro. Vérifiez que les constantes produisent le `std::uint32_t` voulu.

**main.cpp**

```cpp
#include <vix/ErrorIdentity.hpp>
#include <vix/Print.hpp>

#include <string>

constexpr auto missing = vix::ErrorIdentity::define<"example.config">(1);
constexpr auto invalid = vix::ErrorIdentity::define<"example.config">(2);
constexpr auto other = vix::ErrorIdentity::define<"example.files">(1);

static_assert(missing.domain() == "example.config");
static_assert(missing.code() == 1);

int main()
{
    const bool same = missing == vix::ErrorIdentity::define<"example.config">(1);
    const bool different_code = missing == invalid;
    const bool different_domain = missing == other;
    return vix::print(std::string("same=") + (same ? "true" : "false") +
                      " different_code=" + (different_code ? "true" : "false") +
                      " different_domain=" + (different_domain ? "true" : "false")) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
same=true different_code=false different_domain=false
```

`same` compare les deux composantes ; les autres comparaisons sont fausses. Les deux identités de code `1` restent distinctes. [`vix::print()`](/docs/reference/standard/functions/print/) écrit la ligne observée sur stdout si l'écriture réussit.

`ErrorIdentity` n'a ni constructeur par défaut ni état de réussite. Elle se copie et s'affecte comme une valeur ordinaire. `operator==` est `constexpr` ; C++20 permet aussi `!=` synthétisé. L'interface publique ne fournit ni ordre, ni hachage, ni registre global. L'auteur d'une bibliothèque doit documenter et conserver la signification de chaque couple publié. Voir [définir des domaines](/docs/standard/errors/#defining-domains).

### Définitions refusées à la compilation {#identities--definitions-rejected-at-compilation}

Les lignes suivantes sont des **extraits invalides indépendants**, pas un programme exécutable unique :

```cpp
vix::ErrorIdentity::define<"">(1);         // Empty domain.
vix::ErrorIdentity::define<"example">(0);  // Zero code.
vix::ErrorIdentity identity;                // Deleted default constructor.
```

GCC 13 a produit ces extraits de diagnostic lors de compilations séparées :

```text
error: static assertion failed: ErrorIdentity domain must not be empty.
error: call to non-‘constexpr’ function ‘void std::terminate()’
error: use of deleted function ‘vix::ErrorIdentity::ErrorIdentity()’
```

La formulation exacte et les emplacements dépendent du compilateur. Un code non constant est également refusé, car `define()` est `consteval`. Le code est converti en `std::uint32_t` avant le test de zéro : `-1` est accepté comme `UINT32_MAX`, tandis que `4294967296ULL` devient nul et est refusé dans les implémentations C++20 testées. Les deux compilateurs ont accepté un NUL intégré au littéral ; il ne convient pas à un domaine destiné aux échanges textuels ordinaires.
