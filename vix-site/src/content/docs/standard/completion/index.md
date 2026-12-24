# Completion

An operation that can fail has two terminal outcomes: success or failure. An operation that permits cancellation needs a third: it may stop without reaching its objective. [`vix::Completion<T>`](/docs/reference/standard/types/completion/) records exactly one of these outcomes. [`vix::Completion<void>`](/docs/reference/standard/types/completion-void/) does the same when success has no value.

```text
Operation finishes
├── Success   → T (or no value for Completion<void>)
├── Failure   → vix::Error
└── Cancelled → neither value nor Error
```

For example, a download can fail because the connection broke or be cancelled because its user no longer needs it. Cancellation may still leave transferred bytes, allocated resources, or other effects. The operation's contract determines what was done before it stopped.

`Completion` is a **terminal value**. It cannot be pending, start work, wait, request cancellation, or choose which of competing outcomes wins. The operation provider does those things and publishes the final value. [`CompletionStatus`](/docs/reference/standard/enums/completionstatus/) identifies the outcome.

## First success

**main.cpp**

```cpp
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

vix::Completion<int> calculate()
{
    return 42;
}

int main()
{
    auto completion = calculate();

    if (completion.status() == vix::CompletionStatus::Success)
    {
        return vix::print(completion.value()) ? 0 : 1;
    }

    return 1;
}
```

**Terminal**

```console
$ vix main.cpp
42
```

The constructor accepts a `T`, so the integer becomes a successful completion. The completion owns its `int`. The caller checks [`status()`](/docs/reference/standard/types/completion/#status) before borrowing the value through [`value()`](/docs/reference/standard/types/completion/#value). Status describes the operation's outcome, not whether the value has subsequently been moved out.

## Choose the right type

| Contract | Type |
| --- | --- |
| Success or failure, with a value | [`Result<T>`](/docs/reference/standard/types/result/) |
| Success or failure, without a value | [`Result<void>`](/docs/reference/standard/types/result-void/) |
| Success, failure, or cancellation, with a value | `Completion<T>` |
| Success, failure, or cancellation, without a value | `Completion<void>` |

An asynchronous API does not automatically need Completion, and a synchronous calculation may legitimately be cancellable. The deciding question is whether cancellation is a distinct terminal outcome in that API's contract. Neither `Result` nor `Completion` performs the work or represents an operation in progress.

## Learning path

1. [Terminal outcomes](/docs/standard/completion/terminal-outcomes/) constructs and handles each outcome.
2. [Values and ownership](/docs/standard/completion/values-and-ownership/) explains borrowing, transfer, and lifetime.
3. [Value-free completions](/docs/standard/completion/without-values/) covers `Completion<void>`.
4. [Result conversion](/docs/standard/completion/result-conversion/) explains copy and move conversion.
5. [Propagation and composition](/docs/standard/completion/propagation/) makes application decisions explicit.
6. [Operation lifecycle](/docs/standard/completion/operation-lifecycle/) relates outcomes to cancellation, deadlines, and Domain operations.
7. [Exceptions and contracts](/docs/standard/completion/exceptions-and-contracts/) separates operational failure from C++ exceptions and invalid access.
8. [Concurrency and cost](/docs/standard/completion/concurrency-and-cost/) discusses publication, synchronization, and representation.
9. [Practical patterns](/docs/standard/completion/practical-patterns/) applies the model to native programs.
10. [Guarantees and limitations](/docs/standard/completion/guarantees-and-limitations/) supports API design decisions.

The [API references](/docs/reference/standard/types/completion/) give exact overload contracts. The existing [Completion and cancellation](/docs/standard/completion-cancellation/) route remains available for older links.
