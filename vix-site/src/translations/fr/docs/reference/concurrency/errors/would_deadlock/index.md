# vix::concurrency::errors::would_deadlock

Déclaré dans `<vix/concurrency/ExecutionResource.hpp>`. `would_deadlock` est une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) du domaine `vix.concurrency`, avec le code numérique `8`.

## Déclaration

```cpp
inline constexpr auto would_deadlock = ErrorIdentity::define<"vix.concurrency">(8);
```

## Émission et traitement

L’attente d’un travail inachevé depuis un travailleur de la même ressource ou depuis un rappel d’annulation est refusée. L’attente ou la réinitialisation d’une notification depuis son propre rappel retourne aussi cette identité.

**Observation :** Un `WorkHandle::wait()` bloquant sur un travail inachevé, depuis un travailleur de la même ressource ou un rappel d’annulation de Standard, retourne cette erreur. L’attente et la réinitialisation d’une notification depuis son propre rappel peuvent aussi la retourner.

**Réponse :** Déplacez l’attente vers un propriétaire externe ou coordonnez le travail par des notifications, puis quittez le rappel actuel. Un échec de réinitialisation depuis le rappel conserve l’enregistrement pour une libération ultérieure.

Les messages peuvent apporter un contexte lisible, mais l’identité constitue la condition exploitable par le programme. Il s’agit d’une identité d’erreur C++ à l’exécution, pas d’un code de diagnostic du Toolchain.

## Exemple

Si l’attente ne peut pas bloquer sans risque dans le contexte actuel, conservez le handle pour un observateur externe :

```cpp
auto waited = handle.wait();

if (!waited && waited.error().identity() ==
                   vix::concurrency::errors::would_deadlock)
{
    // Return from this worker or callback; wait from an external owner.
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
