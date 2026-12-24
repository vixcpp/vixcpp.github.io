# Results

A function that can fail for an ordinary operational reason needs to return both its outcome and, on failure, a reason. A plain `int` cannot distinguish a valid zero from an error code without a separate convention. A sentinel such as `-1` reserves part of the value range; an output parameter separates the data from its status. Both can be appropriate at a C boundary, but the caller must remember the convention.

`std::optional<T>` expresses presence, not *why* a value is absent. C++ exceptions are useful when an API defines exceptional control flow; they need not be replaced everywhere. C++23 [`std::expected<T, E>`](https://en.cppreference.com/cpp/utility/expected) offers a generic choice of error type. [`vix::Result<T>`](/docs/reference/standard/types/result/) is Vix's C++20 outcome type with a fixed [`vix::Error`](/docs/reference/standard/types/error/) failure channel and one-shot value transfer. Choose the model that matches the interface contract.

```text
Result<T>
├── success: T
└── failure: Error
```

The result owns exactly one alternative. A successful `Result<bool>` may contain `false`; the result's *status* and its *payload* answer different questions. A success without data uses [`Result<void>`](/docs/reference/standard/types/result-void/). An absent value is not automatically a failure.

<span id="return-a-value-or-an-error"></span>

## First success

This program constructs a successful integer result, checks its status, then borrows its value. It needs no error identity because it never constructs a failure.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

int main()
{
    vix::Result<int> count = 42;
    if (!count)
    {
        return 1;
    }
    return vix::print(count.value()) ? 0 : 2;
}
```

**Terminal**

```console
$ vix main.cpp
42
```

The conversion in `if (!count)` checks the outcome. [`value()`](/docs/reference/standard/types/result/#value) returns a reference to the contained `int`; it does not consume it. `vix::print()` returns `bool`, so this example also checks whether printing succeeded. See the [command reference](/docs/toolchain/commands/run/) and [Print reference](/docs/reference/standard/functions/print/).

<span id="observe-the-active-state"></span>

## Choose the right abstraction

| Need | Useful representation |
| --- | --- |
| Only a value, with no failure in the contract | `T` |
| Presence or absence, without a failure reason | `std::optional<T>` |
| Recoverable failure with a Vix identity | `Result<T>` or `Result<void>` |
| A library contract based on exceptions | Exceptions |
| A generic error type in a C++23 API | `std::expected<T, E>` |

A `Result` is already terminal: it has no pending or cancellation state. For a distinct cancellation outcome, see [Completion](/docs/standard/completion/). Read [success and failure](/docs/standard/results/success-and-failure/) next; the [API reference](/docs/reference/standard/types/result/) contains exact declarations.
