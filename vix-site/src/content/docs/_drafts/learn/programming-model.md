# The Vix programming model

Vix programs describe behavior through ordinary C++20 code and explicit contracts for interactions with the world. A Domain exposes operations that make sense to its users; the Standard supplies concepts that connect those operations. For example, a file read and a process spawn are different activities with different resource models, but both can return `Result<T>` and identify an operational error without relying on exception text. This approach reduces fragmentation without turning the platform into one universal runtime that owns every operation.

## Results, errors and completion

A result answers the immediate question: did a synchronous operation return a successful value or an operational failure? An `ErrorIdentity` gives a stable domain and code, whereas a diagnostic message exists to help a human understand what happened. A `Completion<T>` answers a different question for an operation that may finish later: did it finish successfully, fail or become cancelled? Confusing a failure with cancellation obscures both application logic and recovery policy, so they are represented separately. Explore the [result contract](/docs/standard/errors-and-results) and the [completion contract](/docs/standard/completion) before composing asynchronous operations.

## Time and cancellation have their own meaning

Elapsed duration and a timestamp on the wall clock are not interchangeable. A wall clock may jump after synchronization or administrator intervention; a monotonic clock is the appropriate basis for elapsed time and deadlines. Cancellation likewise expresses a **request**, not a guarantee that a thread or network operation was forcibly stopped at a particular instant. The caller needs to understand how the requested operation acknowledges cancellation and when its result becomes terminal. The chapters on [Time and deadlines](/docs/standard/time-and-deadlines) and [Cancellation](/docs/standard/cancellation) explain these boundaries with their concurrency implications.

## Composition without a central application runtime

The four stable Domains provide files, processes, TCP networking and bounded concurrent work. Individual APIs own or borrow different resources, so there cannot be a single rule such as “every operation is safe after its provider is destroyed.” Instead, the contracts specify who owns an operation, which resource must outlive it, how shutdown works and how a caller observes completion. Network provides a `Provider` for progress and TCP resources; Concurrency provides an `ExecutionResource` for submitted callables. Neither is a universal runtime object required by all Vix programs. See [Ownership](/docs/standard/resources-and-ownership), [Network](/docs/domains/network) and [Concurrency](/docs/domains/concurrency).

## Portability is explicit

The Standard's conceptual vocabulary can be used across execution environments without assuming every facility has an implementation everywhere. Native process creation is meaningful on supported operating systems but not available in the current WASI Preview 2 process implementation. Network progress may be driven by a background provider or cooperatively where the platform requires it, and host permission still governs actual socket access. These distinctions belong in a program's design and tests rather than being disguised as portability promises. Consult the [capability guide](/docs/portability) and the [provider architecture](/docs/internals/providers).
