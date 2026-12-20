# vix::concurrency::ExecutionResource::Options

Déclaré dans `<vix/concurrency/ExecutionResource.hpp>`. Configuration des travailleurs et de l’admission.

## Déclaration publique

```cpp
struct Options
{
    std::size_t max_concurrency{1};
    std::size_t max_pending{0};
};
```

## Contrat

Type valeur. La capacité totale du travail accepté est une somme vérifiée. `max_concurrency` doit être positif ; un dépassement ou une taille non prise en charge fait retourner [`invalid_configuration`](/docs/reference/concurrency/errors/invalid_configuration/) par `create()`.

## Interface publique

| Membre | Déclaration |
| --- | --- |
| [`max_concurrency`](#max-concurrency) | `std::size_t max_concurrency{1};` |
| [`max_pending`](#max-pending) | `std::size_t max_pending{0};` |

## Contrats des membres

### Concurrence maximale

`std::size_t max_concurrency{1};`

Nombre de travailleurs natifs. L’observateur d’échéances privé n’est pas compté.

### Travaux en attente au maximum

`std::size_t max_pending{0};`

Places supplémentaires pour des travaux acceptés, au-delà du nombre de travailleurs. Cela ne garantit pas que ces places soient déjà occupées par des travaux en file à tout instant.

## Exemple

```cpp
vix::concurrency::ExecutionResource::Options options;
options.max_concurrency = 2;
options.max_pending = 4;

auto resource = vix::concurrency::ExecutionResource::create(options);
```

Vérifiez `resource` avant de soumettre du travail. Le maximum configuré est de deux fonctions en cours et de quatre places supplémentaires pour des travaux acceptés en attente, sous réserve d’une création de ressource réussie. Consultez [capacité et arrêt](/docs/domains/concurrency/capacity-and-shutdown/).

## Code source

- [ExecutionResource.hpp : déclaration publique et comportement en ligne](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp : cycle de vie natif et synchronisation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Documentation associée

- [Concepts de Concurrency](/docs/domains/concurrency/)
- [Modèle d’exécution](/docs/domains/concurrency/execution-model/)
- [Référence API de Concurrency](/docs/reference/concurrency/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
