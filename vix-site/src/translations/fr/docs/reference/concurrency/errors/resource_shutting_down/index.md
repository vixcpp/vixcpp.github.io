# vix::concurrency::errors::resource_shutting_down

Déclaré dans `<vix/concurrency/ExecutionResource.hpp>`. `resource_shutting_down` est une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) du domaine `vix.concurrency`, avec le code numérique `5`.

## Déclaration

```cpp
inline constexpr auto resource_shutting_down = ErrorIdentity::define<"vix.concurrency">(5);
```

## Émission et traitement

Retournée lorsque `shutdown()` a fermé l’admission ; un travail accepté peut encore se terminer.

**Observation :** `ExecutionResource::submit()` retourne un résultat en échec une fois l’admission fermée par l’arrêt.

**Réponse :** Soumettez à une ressource active détenue par une portée externe. Une ressource dont l’arrêt a commencé ne peut pas être rouverte.

Les messages peuvent apporter un contexte lisible, mais l’identité constitue la condition exploitable par le programme. Il s’agit d’une identité d’erreur C++ à l’exécution, pas d’un code de diagnostic du Toolchain.

## Exemple

Une fois l’admission fermée, une nouvelle soumission exige une autre ressource active :

```cpp
auto submitted = resource.submit([] { return 1; });

if (!submitted && submitted.error().identity() ==
                      vix::concurrency::errors::resource_shutting_down)
{
    // Do not retry on this resource.
}
```

## Code source

- [ExecutionResource.hpp : déclaration publique et comportement en ligne](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp : cycle de vie natif et synchronisation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Documentation associée

- [Concepts de Concurrency](/docs/domains/concurrency/)
- [Modèle d’exécution](/docs/domains/concurrency/execution-model/)
- [Référence API de Concurrency](/docs/reference/concurrency/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
