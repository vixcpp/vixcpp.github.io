## Completion terminal outcomes {#terminal-outcomes}

[`CompletionStatus`](/docs/reference/standard/enums/completionstatus/) is a strongly typed classification. A Completion contains exactly one active alternative. `Success` contains `T` before consumption, `Failure` contains [`Error`](/docs/reference/standard/types/error/), and `Cancelled` contains neither. `status()` can be inspected repeatedly without consuming either alternative. It is not a process exit code, a serialization format, or an indication that work is still pending.

| Status | Meaning | Valid state-specific access |
| --- | --- | --- |
| `Success` | Objective reached | `value()` or one `take()` on `Completion<T>` |
| `Failure` | Operational error | `error()` |
| `Cancelled` | Work stopped under its cancellation contract | None |

### Failure {#terminal-outcomes--failure}

An Error can carry an identity, message, context, and cause. Completion owns the Error; it does not interpret or log it.

**main.cpp**

```cpp
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

constexpr auto invalid_number = vix::ErrorIdentity::define<"example.math">(1);

vix::Completion<int> divide(int numerator, int denominator)
{
    if (denominator == 0)
    {
        return vix::Error(invalid_number, "Division by zero");
    }

    return numerator / denominator;
}

int main()
{
    auto completion = divide(10, 0);

    if (completion.status() == vix::CompletionStatus::Failure)
    {
        return vix::print(completion.error().message()) ? 0 : 1;
    }

    return 1;
}
```

**Terminal**

```console
$ vix main.cpp
Division by zero
```

This small function never produces cancellation; [`Result<int>`](/docs/reference/standard/types/result/) is a better signature if its actual contract has only two outcomes. The example isolates failure construction. An access to `value()` here would violate a programming contract, not return another Error.

### Cancellation {#terminal-outcomes--cancellation}

`cancelled()` constructs a terminal outcome. It does not send a request to a worker, thread, socket, or process.

**main.cpp**

```cpp
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

vix::Completion<int> calculate(bool stop)
{
    if (stop)
    {
        return vix::Completion<int>::cancelled();
    }

    return 42;
}

int main()
{
    auto completion = calculate(true);
    return vix::print(completion.status() == vix::CompletionStatus::Cancelled) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
true
```

Cancellation has no implicit Error or reason field. It does not imply that no side effects occurred. The operation provider must define what an interrupted operation can leave behind.

### Handle all three {#terminal-outcomes--handle-all-three}

Unlike Result, Completion has no boolean conversion. `if (completion)` does not compile. A `switch` without a `default` keeps all three public cases visible.

**main.cpp**

```cpp
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

constexpr auto unavailable = vix::ErrorIdentity::define<"example.operation">(1);

vix::Completion<int> finish(int mode)
{
    if (mode == 1)
    {
        return vix::Error(unavailable, "resource unavailable");
    }
    if (mode == 2)
    {
        return vix::Completion<int>::cancelled();
    }
    return 7;
}

int main()
{
    for (int mode = 0; mode < 3; ++mode)
    {
        auto completion = finish(mode);
        switch (completion.status())
        {
        case vix::CompletionStatus::Success:
            if (!vix::print("Success", completion.take()))
            {
                return 1;
            }
            break;
        case vix::CompletionStatus::Failure:
            if (!vix::print("Failure", completion.error().message()))
            {
                return 1;
            }
            break;
        case vix::CompletionStatus::Cancelled:
            if (!vix::print("Cancelled"))
            {
                return 1;
            }
            break;
        }
    }
    return 0;
}
```

**Terminal**

```console
$ vix main.cpp
Success 7
Failure resource unavailable
Cancelled
```

Do not use the numerical representation of `CompletionStatus` as a wire format or durable storage contract. The public contract is the named alternatives. [Values and ownership](/docs/standard/completion/#values-and-ownership) explains why a successful value may subsequently become unavailable while `status()` remains `Success`.
