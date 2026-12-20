# vix::concurrency::errors::completion_already_taken

Déclaré dans `<vix/concurrency/ExecutionResource.hpp>`. `completion_already_taken` est une [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) du domaine `vix.concurrency`, avec le code numérique `7`.

## Déclaration

```cpp
inline constexpr auto completion_already_taken = ErrorIdentity::define<"vix.concurrency">(7);
```

## Émission et traitement

`Completion<T>` n’est consommable qu’une fois parmi toutes les copies d’un même `WorkHandle<T>`.

**Observation :** `try_take_completion()` ou `take_completion()` retourne un résultat en échec si une autre copie du handle a déjà consommé l’unique achèvement terminal.

**Réponse :** Prévoyez un seul consommateur de l’achèvement. Les autres copies peuvent encore observer sa disponibilité, sans pouvoir reprendre le résultat.

Les messages peuvent apporter un contexte lisible, mais l’identité constitue la condition exploitable par le programme. Il s’agit d’une identité d’erreur C++ à l’exécution, pas d’un code de diagnostic du Toolchain.

## Exemple

Les copies d’un handle partagent un seul achèvement. Un second consommateur peut reconnaître l’échec de sa tentative :

```cpp
auto completion = handle.take_completion();

if (!completion && completion.error().identity() ==
                       vix::concurrency::errors::completion_already_taken)
{
    // Another owner already consumed this work item's completion.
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
