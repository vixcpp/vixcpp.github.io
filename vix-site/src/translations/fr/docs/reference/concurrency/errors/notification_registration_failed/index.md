# vix::concurrency::errors::notification_registration_failed

Déclaré dans `<vix/concurrency/ExecutionResource.hpp>`. `notification_registration_failed` est une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) du domaine `vix.concurrency`, avec le code numérique `16`.

## Déclaration

```cpp
inline constexpr auto notification_registration_failed = ErrorIdentity::define<"vix.concurrency">(16);
```

## Émission et traitement

La construction du rappel peut échouer avant l’enregistrement de la notification.

**Observation :** Dans une compilation avec exceptions, `WorkHandle::on_ready()` peut retourner cette erreur si la préparation du rappel lance une exception avant l’enregistrement.

**Réponse :** Assurez-vous que le rappel est constructible et examinez tout échec de préparation récupérable. Cet appel en échec n’a enregistré aucun rappel.

Les messages peuvent apporter un contexte lisible, mais l’identité constitue la condition exploitable par le programme. Il s’agit d’une identité d’erreur C++ à l’exécution, pas d’un code de diagnostic du Toolchain.

## Exemple

Vérifiez l’enregistrement indépendamment de l’achèvement final du travail :

```cpp
auto subscribed = handle.on_ready([] {});

if (!subscribed && subscribed.error().identity() ==
                       vix::concurrency::errors::notification_registration_failed)
{
    // No callback was installed by this call.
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
