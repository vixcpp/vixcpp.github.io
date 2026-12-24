# vix::concurrency::errors::notification_capacity_exhausted

Déclaré dans `<vix/concurrency/ExecutionResource.hpp>`. `notification_capacity_exhausted` est une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) du domaine `vix.concurrency`, avec le code numérique `17`.

## Déclaration

```cpp
inline constexpr auto notification_capacity_exhausted = ErrorIdentity::define<"vix.concurrency">(17);
```

## Émission et traitement

Les notifications acceptées encore en attente sont limitées par la capacité de travail de la ressource.

**Observation :** `WorkHandle::on_ready()` peut refuser une nouvelle notification lorsque la capacité bornée des obligations de notification de la ressource est pleine.

**Réponse :** Limitez les enregistrements en attente, attendez la fin des rappels précédents ou choisissez une capacité adaptée à la charge.

Les messages peuvent apporter un contexte lisible, mais l’identité constitue la condition exploitable par le programme. Il s’agit d’une identité d’erreur C++ à l’exécution, pas d’un code de diagnostic du Toolchain.

## Exemple

Traitez un refus de notification comme un échec d’admission :

```cpp
auto subscribed = handle.on_ready([] {});

if (!subscribed && subscribed.error().identity() ==
                       vix::concurrency::errors::notification_capacity_exhausted)
{
    // Limit outstanding notification obligations before trying again.
}
```

Le travail peut quand même se terminer ; cet échec ne concerne que l’enregistrement du rappel.

## Code source

- [ExecutionResource.hpp : déclaration publique et comportement en ligne](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp : cycle de vie natif et synchronisation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/src/ExecutionResource.cpp)

## Documentation associée

- [Concepts de Concurrency](/docs/domains/concurrency/)
- [Modèle d’exécution](/docs/domains/concurrency/execution-model/)
- [Référence API de Concurrency](/docs/reference/concurrency/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
