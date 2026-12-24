## Completion guarantees and limitations {#guarantees-and-limitations}

Completion is useful when the operation contract distinguishes Success, Failure, and Cancelled. It owns the active value or Error, and `Completion<void>` represents value-free success. Conversion from Result preserves success or failure. The payload of a successful `Completion<T>` can be borrowed or transferred once. These properties do not imply that all resources referenced by `T` are owned.

| Completion provides | The application or provider must supply |
| --- | --- |
| Three terminal alternatives | Execution, scheduling, waiting and final-outcome policy |
| Value or Error storage | Synchronization and safe publication across threads |
| Explicit cancellation outcome | Cancellation request, observation and cleanup |
| One-time payload transfer | Partial-result and side-effect policy |
| Status and controlled access | Retry, rollback, transaction and application authorization |

There is no pending state, integrated reason for cancellation, timeout status, automatic exception conversion, result aggregation, functional composition, serialization, or recovery from invalid access. A cancelled operation may have effects. `status()` cannot indicate whether a successful payload was consumed. A moved-from object's contents follow the rules of its active type. No general ABI or performance guarantee follows from the current `std::variant` representation.

The primary template rejects references, cv-qualified types, arrays, `Error`, and `void`; the `void` specialization is available. Construction or movement of `T` may throw, and `take()` consumes before moving. Assignment and default construction are deleted. Concurrent mutable access requires external synchronization. Error data and borrowed views have their own [ownership contracts](/docs/standard/errors/#ownership-and-lifetime).

For operations with only Success and Failure, prefer [Result](/docs/standard/results/). For a pending or asynchronous operation, use the relevant provider's operation handle; Completion is the value published after that work finishes. The [reference](/docs/reference/standard/types/completion/) specifies every public overload.
