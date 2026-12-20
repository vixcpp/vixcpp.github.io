# vix::concurrency::errors::notification_exception

Déclaré dans `<vix/concurrency/ExecutionResource.hpp>`. `notification_exception` est une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) du domaine `vix.concurrency`, avec le code numérique `13`.

## Déclaration

```cpp
inline constexpr auto notification_exception = ErrorIdentity::define<"vix.concurrency">(13);
```

## Émission et traitement

L’enregistrement de notification la signale indépendamment du `Completion<T>` déjà publié pour le travail.

**Observation :** Dans une compilation avec exceptions, une exception interceptable sortant d’un rappel `on_ready()` est signalée par `NotificationRegistration::wait()` ou `reset()`. L’achèvement du travail reste inchangé.

**Réponse :** Traitez les exceptions attendues dans le rappel et observez le résultat de l’enregistrement. Ne déduisez pas la réussite du rappel de la disponibilité du travail.

Les messages peuvent apporter un contexte lisible, mais l’identité constitue la condition exploitable par le programme. Il s’agit d’une identité d’erreur C++ à l’exécution, pas d’un code de diagnostic du Toolchain.

## Exemple

Observez le résultat du rappel par son enregistrement, indépendamment de l’achèvement du travail :

```cpp
auto notified = registration.wait();

if (!notified && notified.error().identity() ==
                     vix::concurrency::errors::notification_exception)
{
    // The callback threw; the work completion has its own outcome.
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
