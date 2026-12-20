# Types de Concurrency

| Type | Responsabilité |
| --- | --- |
| [`vix::concurrency::ExecutionResource`](/docs/reference/concurrency/types/executionresource/) | Ressource d’exécution native bornée, à propriété explicite. |
| [`vix::concurrency::ExecutionResource::Options`](/docs/reference/concurrency/types/executionresource-options/) | Configuration des travailleurs et de l’admission. |
| [`vix::concurrency::WorkOptions`](/docs/reference/concurrency/types/workoptions/) | Contrainte facultative fournie avec le travail. |
| [`vix::concurrency::WorkContext`](/docs/reference/concurrency/types/workcontext/) | Vue de l’annulation transmise à une fonction en cours. |
| [`vix::concurrency::WorkHandle<T>`](/docs/reference/concurrency/types/workhandle/) | Observateur et contrôleur copiable d’un travail accepté. |
| [`vix::concurrency::ReadySubscription`](/docs/reference/concurrency/types/readysubscription/) | Résultat d’une vérification atomique de disponibilité ou d’une tentative d’enregistrement. |
| [`vix::concurrency::NotificationRegistration`](/docs/reference/concurrency/types/notificationregistration/) | Propriétaire unique d’un rappel d’achèvement à usage unique. |

## Code source

- [ExecutionResource.hpp : déclaration publique et comportement en ligne](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp : cycle de vie natif et synchronisation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Documentation associée

- [Concepts de Concurrency](/docs/domains/concurrency/)
- [Modèle d’exécution](/docs/domains/concurrency/execution-model/)
- [Référence API de Concurrency](/docs/reference/concurrency/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
