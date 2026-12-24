## Result : Composer des opérations {#composing-operations}

Des opérations dépendantes exigent un ordre explicite. Si une première étape échoue, n'exécutez pas les étapes qui nécessitent sa valeur. Avec Vix 3.0.2, écrivez directement les vérifications : `Result` n'offre ni `map()`, ni `and_then()`, ni `or_else()`, ni macro intégrée de propagation.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

constexpr auto invalid = vix::ErrorIdentity::define<"example.pipeline">(1);

vix::Result<int> read(int input)
{
    if (input < 0)
    {
        return vix::Error(invalid, "input rejected");
    }
    if (!vix::print("read"))
    {
        return vix::Error(invalid, "output failed");
    }
    return input;
}

vix::Result<int> transform(int value)
{
    if (!vix::print("transform"))
    {
        return vix::Error(invalid, "output failed");
    }
    return value + 1;
}

vix::Result<int> process(int input)
{
    auto first = read(input);
    if (!first)
    {
        return first.error();
    }
    auto second = transform(first.value());
    if (!second)
    {
        return second.error();
    }
    return second.take();
}

int main()
{
    auto accepted = process(5);
    auto rejected = process(-1);
    if (!accepted || rejected)
    {
        return 1;
    }
    return vix::print("result: ", accepted.take()) && vix::print(rejected.error().message()) ? 0 : 2;
}
```

**Terminal**

```console
$ vix main.cpp
read
transform
result:  6
input rejected
```

La [commande d’exécution directe](/docs/toolchain/commands/run/) lance ce programme complet.

Le terminal montre l'ordre. L'appel réussi affiche `read`, puis `transform`, puis `result: 6`. L'appel refusé n'affiche finalement que `input rejected` : son étape `read()` retourne avant l'affichage, et `transform()` n'est jamais appelée. Si `transform()` échouait, `process()` retournerait son erreur et éviterait `take()`. La branche explicite permet aussi de choisir un repli.

### Travaux indépendants et récupération {#composing-operations--independent-work-and-recovery}

Pour des opérations indépendantes, invoquez les deux et examinez les deux résultats avant de les combiner ; une chaîne « arrêter au premier échec » évite volontairement les étapes suivantes. Pour un échec récupérable, comparez son identité et construisez une valeur de repli documentée. Pour un échec non récupérable, préservez-le ou transformez-le au lieu de simuler une réussite. Une validation retournant [`Result<void>`](/docs/standard/results/#result-void) peut précéder la construction d'un objet propriétaire ; vérifiez son état avant de construire.

```cpp
// Fragment: each function has an application-defined Result return type.
auto configuration = validate_configuration(input);
if (!configuration)
{
    return configuration.error();
}
auto resource = create_resource(input);
if (!resource)
{
    return resource.error();
}
return resource.take();
```

L'extrait montre le contrôle de flux, pas une API Vix inventée : `validate_configuration` et `create_resource` sont des fonctions de l'application. Le [guide de propagation](/docs/standard/results/#error-propagation) explique quand conserver une identité ou en créer une autre.
