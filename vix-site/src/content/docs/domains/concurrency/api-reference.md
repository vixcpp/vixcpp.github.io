# API reference

The [Concurrency symbol reference](/docs/reference/concurrency/) covers every audited public type, member and error identity. The public headers are `<vix/concurrency.hpp>` and `<vix/concurrency/ExecutionResource.hpp>`; the umbrella adds no separate API identity. Internal `detail` types and worker implementation functions are not application interfaces.

| Public type | Role |
| --- | --- |
| [`ExecutionResource`](/docs/reference/concurrency/types/executionresource/) and [`Options`](/docs/reference/concurrency/types/executionresource-options/) | Own workers, capacity, admission and shutdown. |
| [`WorkOptions`](/docs/reference/concurrency/types/workoptions/) | Optional absolute deadline for submission. |
| [`WorkContext`](/docs/reference/concurrency/types/workcontext/) | Cancellation view valid during invocation. |
| [`WorkHandle<T>`](/docs/reference/concurrency/types/workhandle/) | Shared observation and one-shot terminal outcome. |
| [`ReadySubscription`](/docs/reference/concurrency/types/readysubscription/) | Atomic already-ready decision or registration transfer. |
| [`NotificationRegistration`](/docs/reference/concurrency/types/notificationregistration/) | Callback lifetime and quiescence. |

The [error reference](/docs/reference/concurrency/errors/) lists 19 public identities in the `vix.concurrency` domain. These are [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) values returned by C++ API operations. They are distinct from Toolchain diagnostics. The reference inventory is checked against source revision `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`.

For a first operation, create an `ExecutionResource`, check its `Result`, then submit a callable and check whether the resource accepted it. [Getting started](/docs/domains/concurrency/getting-started/) shows a complete program; the individual [`submit()`](/docs/reference/concurrency/types/executionresource/#submit) contract explains accepted work, capacity rejection, and lifetime requirements.

## Source code

- [ExecutionResource.hpp: public declarations and inline submission machinery](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp: worker, deadline, notification and shutdown implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency overview](/docs/domains/concurrency/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
- [Standard time and deadlines](/docs/standard/time/)
- [Platform support](/docs/domains/concurrency/platform-support/)
