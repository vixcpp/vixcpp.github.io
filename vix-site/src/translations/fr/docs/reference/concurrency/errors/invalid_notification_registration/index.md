# vix::concurrency::errors::invalid_notification_registration

Déclaré dans `<vix/concurrency/ExecutionResource.hpp>`. `invalid_notification_registration` est une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) du domaine `vix.concurrency`, avec le code numérique `15`.

## Déclaration

```cpp
inline constexpr auto invalid_notification_registration = ErrorIdentity::define<"vix.concurrency">(15);
```

## Émission et traitement

Par exemple, `take_registration()` échoue si le travail était déjà prêt ou si l’enregistrement a déjà été extrait.

**Observation :** `ReadySubscription::take_registration()` retourne cette erreur en l’absence d’enregistrement ou s’il a déjà été extrait. `NotificationRegistration::wait()` ou `reset()` peuvent la signaler pour un enregistrement vide.

**Réponse :** Vérifiez `already_ready()` avant l’extraction, transférez l’enregistrement une seule fois et conservez un propriétaire valide jusqu’à la fin du rappel.

Les messages peuvent apporter un contexte lisible, mais l’identité constitue la condition exploitable par le programme. Il s’agit d’une identité d’erreur C++ à l’exécution, pas d’un code de diagnostic du Toolchain.

## Exemple

Un enregistrement vide ne comporte aucun rappel à attendre :

```cpp
vix::concurrency::NotificationRegistration registration;
auto waited = registration.wait();

if (!waited && waited.error().identity() ==
                   vix::concurrency::errors::invalid_notification_registration)
{
    // Retain a registration obtained from ReadySubscription instead.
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
