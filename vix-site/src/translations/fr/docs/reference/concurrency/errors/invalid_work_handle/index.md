# vix::concurrency::errors::invalid_work_handle

Déclaré dans `<vix/concurrency/ExecutionResource.hpp>`. `invalid_work_handle` est une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) du domaine `vix.concurrency`, avec le code numérique `6`.

## Déclaration

```cpp
inline constexpr auto invalid_work_handle = ErrorIdentity::define<"vix.concurrency">(6);
```

## Émission et traitement

Par exemple, un `WorkHandle` construit par défaut ou déplacé ne peut ni attendre ni consommer un achèvement.

**Observation :** `WorkHandle::wait()`, l’extraction d’achèvement ou `on_ready()` peuvent échouer sur un handle vide. `ExecutionResource::submit()` peut signaler cette identité sur une ressource déplacée.

**Réponse :** Vérifiez `valid()` avant d’utiliser le handle et conservez la ressource créée au lieu de soumettre sur un objet déplacé.

Les messages peuvent apporter un contexte lisible, mais l’identité constitue la condition exploitable par le programme. Il s’agit d’une identité d’erreur C++ à l’exécution, pas d’un code de diagnostic du Toolchain.

## Exemple

Un handle vide ne peut pas observer un travail :

```cpp
vix::concurrency::WorkHandle<int> handle;
auto waited = handle.wait();

if (!waited && waited.error().identity() ==
                   vix::concurrency::errors::invalid_work_handle)
{
    // Keep the handle returned by a successful submission.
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
