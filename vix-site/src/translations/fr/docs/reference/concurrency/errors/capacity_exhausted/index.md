# vix::concurrency::errors::capacity_exhausted

Déclaré dans `<vix/concurrency/ExecutionResource.hpp>`. `capacity_exhausted` est une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) du domaine `vix.concurrency`, avec le code numérique `4`.

## Déclaration

```cpp
inline constexpr auto capacity_exhausted = ErrorIdentity::define<"vix.concurrency">(4);
```

## Émission et traitement

Le nombre total de travaux acceptés est limité par max_concurrency + max_pending ; une entrée achevée peut encore occuper brièvement une place avant son retrait.

**Observation :** `ExecutionResource::submit()` retourne un `Result<WorkHandle<T>>` en échec lorsqu’aucune place d’admission n’est disponible.

**Réponse :** Maintenez la demande des producteurs dans la capacité configurée ou réessayez selon une politique applicative après le retrait du travail. `ready()` peut devenir vrai avant la libération effective d’une place.

Les messages peuvent apporter un contexte lisible, mais l’identité constitue la condition exploitable par le programme. Il s’agit d’une identité d’erreur C++ à l’exécution, pas d’un code de diagnostic du Toolchain.

## Exemple

Après une soumission refusée, distinguez la pression temporaire d’admission des autres échecs :

```cpp
auto submitted = resource.submit([] { return 1; });

if (!submitted && submitted.error().identity() ==
                      vix::concurrency::errors::capacity_exhausted)
{
    // Reduce the producer's outstanding work or retry after a slot retires.
}
```

La politique de réessai appartient à l’application ; la disponibilité d’un autre handle ne réserve pas elle-même une place.

## Code source

- [ExecutionResource.hpp : déclaration publique et comportement en ligne](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp : cycle de vie natif et synchronisation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Documentation associée

- [Concepts de Concurrency](/docs/domains/concurrency/)
- [Modèle d’exécution](/docs/domains/concurrency/execution-model/)
- [Référence API de Concurrency](/docs/reference/concurrency/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
