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
