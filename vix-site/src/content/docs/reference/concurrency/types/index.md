# Concurrency types

| Type | Responsibility |
| --- | --- |
| [`vix::concurrency::ExecutionResource`](/docs/reference/concurrency/types/executionresource/) | An explicitly owned bounded native execution resource. |
| [`vix::concurrency::ExecutionResource::Options`](/docs/reference/concurrency/types/executionresource-options/) | Worker and admission configuration. |
| [`vix::concurrency::WorkOptions`](/docs/reference/concurrency/types/workoptions/) | Optional constraint supplied with work. |
| [`vix::concurrency::WorkContext`](/docs/reference/concurrency/types/workcontext/) | Cancellation view passed to a running callable. |
| [`vix::concurrency::WorkHandle<T>`](/docs/reference/concurrency/types/workhandle/) | Copyable observer and controller of one accepted work item. |
| [`vix::concurrency::ReadySubscription`](/docs/reference/concurrency/types/readysubscription/) | Result of an atomic ready check or registration attempt. |
| [`vix::concurrency::NotificationRegistration`](/docs/reference/concurrency/types/notificationregistration/) | Unique owner of a one-shot completion callback. |

## Members

| Type | Members |
| --- | --- |
| [`Options`](/docs/reference/concurrency/types/executionresource-options/) | [`max_concurrency`](/docs/reference/concurrency/types/executionresource-options/#max-concurrency), [`max_pending`](/docs/reference/concurrency/types/executionresource-options/#max-pending) |
| [`ExecutionResource`](/docs/reference/concurrency/types/executionresource/) | [`ExecutionResource`](/docs/reference/concurrency/types/executionresource/#construction), [`create`](/docs/reference/concurrency/types/executionresource/#create), [`is_shutdown`](/docs/reference/concurrency/types/executionresource/#is-shutdown), [`operator=`](/docs/reference/concurrency/types/executionresource/#construction), [`shutdown`](/docs/reference/concurrency/types/executionresource/#shutdown), [`submit`](/docs/reference/concurrency/types/executionresource/#submit), [`~ExecutionResource`](/docs/reference/concurrency/types/executionresource/#destruction) |
| [`NotificationRegistration`](/docs/reference/concurrency/types/notificationregistration/) | [`NotificationRegistration`](/docs/reference/concurrency/types/notificationregistration/#construction), [`deactivate`](/docs/reference/concurrency/types/notificationregistration/#deactivate), [`operator=`](/docs/reference/concurrency/types/notificationregistration/#construction), [`reset`](/docs/reference/concurrency/types/notificationregistration/#reset), [`valid`](/docs/reference/concurrency/types/notificationregistration/#valid), [`wait`](/docs/reference/concurrency/types/notificationregistration/#wait), [`~NotificationRegistration`](/docs/reference/concurrency/types/notificationregistration/#destruction) |
| [`ReadySubscription`](/docs/reference/concurrency/types/readysubscription/) | [`ReadySubscription`](/docs/reference/concurrency/types/readysubscription/#construction), [`already_ready`](/docs/reference/concurrency/types/readysubscription/#already-ready), [`operator=`](/docs/reference/concurrency/types/readysubscription/#construction), [`take_registration`](/docs/reference/concurrency/types/readysubscription/#take-registration) |
| [`WorkContext`](/docs/reference/concurrency/types/workcontext/) | [`cancellation_token`](/docs/reference/concurrency/types/workcontext/#cancellation-token), [`stop_requested`](/docs/reference/concurrency/types/workcontext/#stop-requested) |
| [`WorkHandle<T>`](/docs/reference/concurrency/types/workhandle/) | [`WorkHandle`](/docs/reference/concurrency/types/workhandle/#construction), [`on_ready`](/docs/reference/concurrency/types/workhandle/#on-ready), [`operator=`](/docs/reference/concurrency/types/workhandle/#construction), [`ready`](/docs/reference/concurrency/types/workhandle/#ready), [`request_cancel`](/docs/reference/concurrency/types/workhandle/#request-cancel), [`take_completion`](/docs/reference/concurrency/types/workhandle/#take-completion), [`try_take_completion`](/docs/reference/concurrency/types/workhandle/#try-take-completion), [`valid`](/docs/reference/concurrency/types/workhandle/#valid), [`wait`](/docs/reference/concurrency/types/workhandle/#wait), [`~WorkHandle`](/docs/reference/concurrency/types/workhandle/#destruction) |
| [`WorkOptions`](/docs/reference/concurrency/types/workoptions/) | [`deadline`](/docs/reference/concurrency/types/workoptions/#deadline) |

## Source code

- [ExecutionResource.hpp: public declaration and inline behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp: native lifecycle and synchronization](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency concepts](/docs/domains/concurrency/)
- [Execution model](/docs/domains/concurrency/execution-model/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
