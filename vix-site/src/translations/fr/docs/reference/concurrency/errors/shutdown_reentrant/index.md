# vix::concurrency::errors::shutdown_reentrant

Déclaré dans `<vix/concurrency/ExecutionResource.hpp>`. `shutdown_reentrant` est une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) du domaine `vix.concurrency`, avec le code numérique `12`.

## Déclaration

```cpp
inline constexpr auto shutdown_reentrant = ErrorIdentity::define<"vix.concurrency">(12);
```

## Émission et traitement

La ressource refuse un arrêt récursif sur le même thread d’arrêt.

**Observation :** Un appel récursif de `ExecutionResource::shutdown()` sur le thread qui possède l’arrêt courant retourne cette erreur.

**Réponse :** Évitez d’appeler l’arrêt depuis du code exécuté pendant la même séquence d’arrêt. Attendez depuis un autre propriétaire externe si un thread effectue déjà l’arrêt.

Les messages peuvent apporter un contexte lisible, mais l’identité constitue la condition exploitable par le programme. Il s’agit d’une identité d’erreur C++ à l’exécution, pas d’un code de diagnostic du Toolchain.

## Exemple

Un arrêt récursif sur son thread propriétaire est refusé :

```cpp
auto stopped = resource.shutdown();

if (!stopped && stopped.error().identity() ==
                    vix::concurrency::errors::shutdown_reentrant)
{
    // Let the outer shutdown call finish; do not call it recursively.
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
