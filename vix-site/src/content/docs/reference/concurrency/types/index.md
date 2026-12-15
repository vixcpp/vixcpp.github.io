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

## Source code

- [ExecutionResource.hpp — public declaration and inline behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp — native lifecycle and synchronization](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency concepts](/docs/domains/concurrency/)
- [Execution model](/docs/domains/concurrency/execution-model/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
