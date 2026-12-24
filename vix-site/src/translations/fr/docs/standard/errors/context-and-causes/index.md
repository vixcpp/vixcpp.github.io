## Contexte et causes {#context-and-causes}

L'identité décrit la sorte d'échec ; un [`Context`](/docs/reference/standard/types/error-context/) enregistre une circonstance. `Context` contient deux chaînes possédées, `key` et `value`. [`with_context()`](/docs/reference/standard/types/error/#with-context) ajoute une entrée sans changer l'identité ni la cause. [`contexts()`](/docs/reference/standard/types/error/#contexts) expose un `span` ordonné et emprunté. Il s'agit d'une séquence, pas d'une map : les clés répétées et les valeurs vides sont conservées, sans recherche ni règle d'unicité intégrée.

**main.cpp**

```cpp
#include <vix/Error.hpp>
#include <vix/Print.hpp>

#include <string>
#include <utility>

int main()
{
    constexpr auto invalid = vix::ErrorIdentity::define<"example.config">(1);
    const vix::Error original(invalid, "invalid configuration");
    auto enriched = original.with_context({"field", "threads"});
    enriched = std::move(enriched).with_context({"field", "workers"});
    enriched = std::move(enriched).with_context({"detail", ""});
    if (!original.contexts().empty() || enriched.identity() != invalid) return 2;
    for (const auto &entry : enriched.contexts())
    {
        if (!vix::print(entry.key + "=" + entry.value)) return 1;
    }
    return 0;
}
```

**Terminal**

```console
$ vix main.cpp
field=threads
field=workers
detail=
```

La surcharge lvalue `with_context(Context) const &` copie l'original avant l'ajout. La surcharge rvalue `with_context(Context) &&` ajoute à une erreur déplaçable et la retourne par déplacement. Ces expressions peuvent allouer ; la seconde ne supprime pas universellement les allocations. La sortie conserve l'ordre d'insertion et les deux clés `field`.

### La cause répond à une autre question {#context-and-causes--a-cause-answers-a-different-question}

Si une opération de configuration échoue *parce que* l'accès au fichier a échoué, créez une `Error` de niveau supérieur avec sa propre identité et passez-lui l'erreur du fichier comme cause. [`has_cause()`](/docs/reference/standard/types/error/#has-cause) détecte sa présence ; [`cause()`](/docs/reference/standard/types/error/#cause) retourne un pointeur emprunté éventuellement nul.

```text
example.config:1  cannot load configuration
└── example.files:1  permission denied
```

**main.cpp**

```cpp
#include <vix/Error.hpp>
#include <vix/Print.hpp>

#include <string>
#include <utility>

int main()
{
    constexpr auto denied = vix::ErrorIdentity::define<"example.files">(1);
    constexpr auto load_failed = vix::ErrorIdentity::define<"example.config">(1);
    const vix::Error file_error(denied, "permission denied");
    const vix::Error config_error(load_failed, "cannot load configuration", file_error);
    if (!config_error.has_cause() || config_error.cause()->identity() != denied) return 2;
    if (!vix::print(std::string(config_error.message()))) return 1;
    return vix::print(std::string(config_error.cause()->message())) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
cannot load configuration
permission denied
```

L'`identity()` externe vaut `example.config:1` ; elle ne devient jamais automatiquement celle de la cause. Chaque `Error` possède au maximum une cause directe : plusieurs couches forment une chaîne, et non un ensemble d'échecs indépendants. Les copies partagent une cause immuable, tandis que messages et contextes sont copiés par valeur. Gardez l'erreur externe propriétaire en vie pendant l'inspection du pointeur de cause. Continuez avec [propagation et enrichissement](/docs/standard/errors/#propagation-and-enrichment).
