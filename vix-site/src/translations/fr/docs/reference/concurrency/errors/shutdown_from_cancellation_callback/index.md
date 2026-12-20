# vix::concurrency::errors::shutdown_from_cancellation_callback

Déclaré dans `<vix/concurrency/ExecutionResource.hpp>`. `shutdown_from_cancellation_callback` est une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) du domaine `vix.concurrency`, avec le code numérique `10`.

## Déclaration

```cpp
inline constexpr auto shutdown_from_cancellation_callback = ErrorIdentity::define<"vix.concurrency">(10);
```

## Émission et traitement

L’exécution synchrone d’un rappel d’annulation ne permet pas de rappeler l’arrêt en toute sûreté.

**Observation :** `ExecutionResource::shutdown()` retourne cette erreur depuis un rappel d’annulation synchrone de Standard.

**Réponse :** Gardez le rappel bref et faites demander l’arrêt par un propriétaire externe après son retour.

Les messages peuvent apporter un contexte lisible, mais l’identité constitue la condition exploitable par le programme. Il s’agit d’une identité d’erreur C++ à l’exécution, pas d’un code de diagnostic du Toolchain.

## Exemple

L’appelant de `shutdown()` peut distinguer ce contexte d’appel dangereux :

```cpp
auto stopped = resource.shutdown();

if (!stopped && stopped.error().identity() ==
                    vix::concurrency::errors::shutdown_from_cancellation_callback)
{
    // Arrange for an external owner to call shutdown after this callback ends.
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
