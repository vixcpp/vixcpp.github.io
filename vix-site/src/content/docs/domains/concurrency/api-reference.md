# API reference

The [Concurrency symbol reference](/docs/reference/concurrency/) covers every public type, member and error identity. The public headers are `<vix/concurrency.hpp>` and `<vix/concurrency/ExecutionResource.hpp>`; the umbrella adds no separate API identity. Internal `detail` types and worker implementation functions are not application interfaces.

| Public type | Role |
| --- | --- |
| [`ExecutionResource`](/docs/reference/concurrency/types/executionresource/) and [`Options`](/docs/reference/concurrency/types/executionresource-options/) | Own workers, capacity, admission and shutdown. |
| [`WorkOptions`](/docs/reference/concurrency/types/workoptions/) | Optional absolute deadline for submission. |
| [`WorkContext`](/docs/reference/concurrency/types/workcontext/) | Cancellation view valid during invocation. |
| [`WorkHandle<T>`](/docs/reference/concurrency/types/workhandle/) | Shared observation and one-shot terminal outcome. |
| [`ReadySubscription`](/docs/reference/concurrency/types/readysubscription/) | Atomic already-ready decision or registration transfer. |
| [`NotificationRegistration`](/docs/reference/concurrency/types/notificationregistration/) | Callback lifetime and quiescence. |

The [error reference](/docs/reference/concurrency/errors/) lists 19 public identities in the `vix.concurrency` domain. These are [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) values returned by C++ API operations. They are distinct from Toolchain diagnostics.

For a first operation, create an `ExecutionResource`, check its `Result`, then submit a callable and check whether the resource accepted it. [Getting started](/docs/domains/concurrency/getting-started/) shows a complete program; the individual [`submit()`](/docs/reference/concurrency/types/executionresource/#submit) contract explains accepted work, capacity rejection, and lifetime requirements.

<a id="source-code"></a><a id="related-documentation"></a>
