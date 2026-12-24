# vix::concurrency::errors::notification_already_registered

Déclaré dans `<vix/concurrency/ExecutionResource.hpp>`. `notification_already_registered` est une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) du domaine `vix.concurrency`, avec le code numérique `14`.

## Déclaration

```cpp
inline constexpr auto notification_already_registered = ErrorIdentity::define<"vix.concurrency">(14);
```

## Émission et traitement

Un seul rappel peut être enregistré pour un travail, y compris parmi les copies du même `WorkHandle` ; son retrait ne libère pas l’emplacement pour un nouvel enregistrement.

**Observation :** `WorkHandle::on_ready()` retourne cette erreur après la réservation de l’unique emplacement de rappel du travail, éventuellement par une autre copie du handle.

**Réponse :** Enregistrez le rappel une seule fois avant l’état terminal du travail. Désactiver un enregistrement ne libère pas son emplacement.

Les messages peuvent apporter un contexte lisible, mais l’identité constitue la condition exploitable par le programme. Il s’agit d’une identité d’erreur C++ à l’exécution, pas d’un code de diagnostic du Toolchain.

## Exemple

L’emplacement du rappel est partagé par les copies d’un handle de travail :

```cpp
auto subscribed = handle.on_ready([] {});

if (!subscribed && subscribed.error().identity() ==
                       vix::concurrency::errors::notification_already_registered)
{
    // Keep the first registration owner instead of registering again.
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
