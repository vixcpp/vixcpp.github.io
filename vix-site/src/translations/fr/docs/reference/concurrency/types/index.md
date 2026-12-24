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

## Membres

| Type | Membres |
| --- | --- |
| [`Options`](/docs/reference/concurrency/types/executionresource-options/) | [`max_concurrency`](/docs/reference/concurrency/types/executionresource-options/#max-concurrency), [`max_pending`](/docs/reference/concurrency/types/executionresource-options/#max-pending) |
| [`ExecutionResource`](/docs/reference/concurrency/types/executionresource/) | [`ExecutionResource`](/docs/reference/concurrency/types/executionresource/#construction), [`create`](/docs/reference/concurrency/types/executionresource/#create), [`is_shutdown`](/docs/reference/concurrency/types/executionresource/#is-shutdown), [`operator=`](/docs/reference/concurrency/types/executionresource/#construction), [`shutdown`](/docs/reference/concurrency/types/executionresource/#shutdown), [`submit`](/docs/reference/concurrency/types/executionresource/#submit), [`~ExecutionResource`](/docs/reference/concurrency/types/executionresource/#destruction) |
| [`NotificationRegistration`](/docs/reference/concurrency/types/notificationregistration/) | [`NotificationRegistration`](/docs/reference/concurrency/types/notificationregistration/#construction), [`deactivate`](/docs/reference/concurrency/types/notificationregistration/#deactivate), [`operator=`](/docs/reference/concurrency/types/notificationregistration/#construction), [`reset`](/docs/reference/concurrency/types/notificationregistration/#reset), [`valid`](/docs/reference/concurrency/types/notificationregistration/#valid), [`wait`](/docs/reference/concurrency/types/notificationregistration/#wait), [`~NotificationRegistration`](/docs/reference/concurrency/types/notificationregistration/#destruction) |
| [`ReadySubscription`](/docs/reference/concurrency/types/readysubscription/) | [`ReadySubscription`](/docs/reference/concurrency/types/readysubscription/#construction), [`already_ready`](/docs/reference/concurrency/types/readysubscription/#already-ready), [`operator=`](/docs/reference/concurrency/types/readysubscription/#construction), [`take_registration`](/docs/reference/concurrency/types/readysubscription/#take-registration) |
| [`WorkContext`](/docs/reference/concurrency/types/workcontext/) | [`cancellation_token`](/docs/reference/concurrency/types/workcontext/#cancellation-token), [`stop_requested`](/docs/reference/concurrency/types/workcontext/#stop-requested) |
| [`WorkHandle<T>`](/docs/reference/concurrency/types/workhandle/) | [`WorkHandle`](/docs/reference/concurrency/types/workhandle/#construction), [`on_ready`](/docs/reference/concurrency/types/workhandle/#on-ready), [`operator=`](/docs/reference/concurrency/types/workhandle/#construction), [`ready`](/docs/reference/concurrency/types/workhandle/#ready), [`request_cancel`](/docs/reference/concurrency/types/workhandle/#request-cancel), [`take_completion`](/docs/reference/concurrency/types/workhandle/#take-completion), [`try_take_completion`](/docs/reference/concurrency/types/workhandle/#try-take-completion), [`valid`](/docs/reference/concurrency/types/workhandle/#valid), [`wait`](/docs/reference/concurrency/types/workhandle/#wait), [`~WorkHandle`](/docs/reference/concurrency/types/workhandle/#destruction) |
| [`WorkOptions`](/docs/reference/concurrency/types/workoptions/) | [`deadline`](/docs/reference/concurrency/types/workoptions/#deadline) |

## Code source

- [ExecutionResource.hpp : déclaration publique et comportement en ligne](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp : cycle de vie natif et synchronisation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/src/ExecutionResource.cpp)

## Documentation associée

- [Concepts de Concurrency](/docs/domains/concurrency/)
- [Modèle d’exécution](/docs/domains/concurrency/execution-model/)
- [Référence API de Concurrency](/docs/reference/concurrency/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
