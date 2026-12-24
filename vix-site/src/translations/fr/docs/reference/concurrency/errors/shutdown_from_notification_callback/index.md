# vix::concurrency::errors::shutdown_from_notification_callback

Déclaré dans `<vix/concurrency/ExecutionResource.hpp>`. `shutdown_from_notification_callback` est une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) du domaine `vix.concurrency`, avec le code numérique `18`.

## Déclaration

```cpp
inline constexpr auto shutdown_from_notification_callback = ErrorIdentity::define<"vix.concurrency">(18);
```

## Émission et traitement

L’arrêt ne peut pas attendre la fin de sa propre notification ni de son contexte de nettoyage.

**Observation :** `ExecutionResource::shutdown()` retourne cette erreur depuis un rappel de disponibilité possédé par la ressource ou son contexte de nettoyage.

**Réponse :** Laissez le rappel se terminer et chargez un propriétaire externe de l’arrêt. Ne détruisez pas la ressource active dans le rappel.

Les messages peuvent apporter un contexte lisible, mais l’identité constitue la condition exploitable par le programme. Il s’agit d’une identité d’erreur C++ à l’exécution, pas d’un code de diagnostic du Toolchain.

## Exemple

Un rappel de disponibilité doit laisser l’arrêt de la ressource à un propriétaire externe :

```cpp
auto stopped = resource.shutdown();

if (!stopped && stopped.error().identity() ==
                    vix::concurrency::errors::shutdown_from_notification_callback)
{
    // Return from the callback; an external owner can shut down afterward.
}
```

## Code source

- [ExecutionResource.hpp : déclaration publique et comportement en ligne](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp : cycle de vie natif et synchronisation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/src/ExecutionResource.cpp)

## Documentation associée

- [Concepts de Concurrency](/docs/domains/concurrency/)
- [Modèle d’exécution](/docs/domains/concurrency/execution-model/)
- [Référence API de Concurrency](/docs/reference/concurrency/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
