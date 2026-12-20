# vix::concurrency::errors::deadline_expired

Déclaré dans `<vix/concurrency/ExecutionResource.hpp>`. `deadline_expired` est une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) du domaine `vix.concurrency`, avec le code numérique `19`.

## Déclaration

```cpp
inline constexpr auto deadline_expired = ErrorIdentity::define<"vix.concurrency">(19);
```

## Émission et traitement

Une soumission dont l’échéance est déjà dépassée est refusée sans consommer la fonction. Un travail en attente peut échouer ainsi ; un travail en cours reçoit seulement une demande d’annulation coopérative.

**Observation :** Un `submit(WorkOptions, ...)` avec échéance déjà dépassée retourne ce `Result` en échec sans admission. Un travail en attente qui expire publie un `Completion<T>` en échec avec la même identité.

**Réponse :** Choisissez une échéance monotone future si le travail reste utile. Un travail en cours reçoit plutôt une demande d’annulation ; son achèvement final peut quand même réussir.

Les messages peuvent apporter un contexte lisible, mais l’identité constitue la condition exploitable par le programme. Il s’agit d’une identité d’erreur C++ à l’exécution, pas d’un code de diagnostic du Toolchain.

## Exemple

Une échéance dépassée peut refuser l’admission avant qu’un handle de travail existe :

```cpp
vix::concurrency::WorkOptions options{
    vix::Deadline::after(vix::Duration::zero())
};
auto submitted = resource.submit(options, [] { return 1; });

if (!submitted && submitted.error().identity() ==
                      vix::concurrency::errors::deadline_expired)
{
    // No work was admitted by this call.
}
```

Un travail accepté avant son échéance peut aussi publier cette identité dans son achèvement.

## Code source

- [ExecutionResource.hpp : déclaration publique et comportement en ligne](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp : cycle de vie natif et synchronisation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Documentation associée

- [Concepts de Concurrency](/docs/domains/concurrency/)
- [Modèle d’exécution](/docs/domains/concurrency/execution-model/)
- [Référence API de Concurrency](/docs/reference/concurrency/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
