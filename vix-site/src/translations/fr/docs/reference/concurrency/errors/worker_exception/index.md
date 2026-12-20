# vix::concurrency::errors::worker_exception

Déclaré dans `<vix/concurrency/ExecutionResource.hpp>`. `worker_exception` est une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) du domaine `vix.concurrency`, avec le code numérique `11`.

## Déclaration

```cpp
inline constexpr auto worker_exception = ErrorIdentity::define<"vix.concurrency">(11);
```

## Émission et traitement

Dans une compilation avec exceptions, une exception interceptable sortant d’une fonction de travail devient un `Completion<T>` en échec ; elle se distingue des échecs de rappel de notification.

**Observation :** Une exception sortant d’une fonction acceptée devient un `Completion<T>` en échec dans une compilation avec exceptions. Le `submit()` initial peut néanmoins avoir réussi.

**Réponse :** Examinez l’erreur de l’achèvement, corrigez la fonction ou interceptez et traduisez en son sein les exceptions attendues. Cette identité ne décrit pas les échecs des rappels de notification.

Les messages peuvent apporter un contexte lisible, mais l’identité constitue la condition exploitable par le programme. Il s’agit d’une identité d’erreur C++ à l’exécution, pas d’un code de diagnostic du Toolchain.

## Exemple

Vérifiez le résultat terminal du travail accepté après avoir extrait son achèvement :

```cpp
auto taken = handle.take_completion();

if (taken && taken.value().status() == vix::CompletionStatus::Failure &&
    taken.value().error().identity() == vix::concurrency::errors::worker_exception)
{
    // The callable threw in an exception-enabled build.
}
```

Un `submit()` en échec serait plutôt observé dans son `Result` d’admission.

## Code source

- [ExecutionResource.hpp : déclaration publique et comportement en ligne](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp : cycle de vie natif et synchronisation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Documentation associée

- [Concepts de Concurrency](/docs/domains/concurrency/)
- [Modèle d’exécution](/docs/domains/concurrency/execution-model/)
- [Référence API de Concurrency](/docs/reference/concurrency/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
