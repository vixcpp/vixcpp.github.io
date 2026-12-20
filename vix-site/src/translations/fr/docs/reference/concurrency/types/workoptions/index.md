# vix::concurrency::WorkOptions

Déclaré dans `<vix/concurrency/ExecutionResource.hpp>`. Contrainte facultative fournie avec le travail.

## Déclaration publique

```cpp
struct WorkOptions
{
    std::optional<Deadline> deadline{};
};
```

## Contrat

Une échéance absente n’impose aucune limite de temps. L’échéance utilise l’horloge monotone locale au processus. Elle est vérifiée à l’admission et surveillée ensuite ; elle n’interrompt pas de force un code C++ en cours.

## Interface publique

| Membre | Déclaration |
| --- | --- |
| [`deadline`](#deadline) | `std::optional<Deadline> deadline{};` |

## Contrats des membres

### Échéance

`std::optional<Deadline> deadline{};`

Une `vix::Deadline` absolue ; une admission après échéance retourne [`deadline_expired`](/docs/reference/concurrency/errors/deadline_expired/), une expiration en attente publie un échec et une expiration en cours demande l’annulation.

## Exemple

```cpp
vix::concurrency::WorkOptions options;
options.deadline = vix::Deadline::after(vix::Duration::milliseconds(5000));
```

Transmettez `options` à `ExecutionResource::submit()` avant la fonction. L’expiration n’arrête pas une fonction en cours si elle ne coopère pas avec l’annulation. Consultez le [modèle d’exécution](/docs/domains/concurrency/execution-model/).

## Code source

- [ExecutionResource.hpp : déclaration publique et comportement en ligne](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp : cycle de vie natif et synchronisation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Documentation associée

- [Concepts de Concurrency](/docs/domains/concurrency/)
- [Modèle d’exécution](/docs/domains/concurrency/execution-model/)
- [Référence API de Concurrency](/docs/reference/concurrency/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
