# vix::concurrency::errors::shutdown_from_worker

Déclaré dans `<vix/concurrency/ExecutionResource.hpp>`. `shutdown_from_worker` est une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) du domaine `vix.concurrency`, avec le code numérique `9`.

## Déclaration

```cpp
inline constexpr auto shutdown_from_worker = ErrorIdentity::define<"vix.concurrency">(9);
```

## Émission et traitement

Un travailleur ne peut pas attendre la fin des travailleurs de sa propre ressource.

**Observation :** `ExecutionResource::shutdown()` retourne cette erreur lorsqu’un travailleur tente d’attendre la fin de sa ressource.

**Réponse :** Chargez un propriétaire externe de demander et vérifier l’arrêt après le retour du travailleur. Ne détruisez pas la ressource active sur ce travailleur.

Les messages peuvent apporter un contexte lisible, mais l’identité constitue la condition exploitable par le programme. Il s’agit d’une identité d’erreur C++ à l’exécution, pas d’un code de diagnostic du Toolchain.

## Exemple

Un travailleur de la ressource ne peut pas attendre la fin de son propre groupe :

```cpp
auto stopped = resource.shutdown();

if (!stopped && stopped.error().identity() ==
                    vix::concurrency::errors::shutdown_from_worker)
{
    // Keep the resource alive until an external owner performs shutdown.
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
