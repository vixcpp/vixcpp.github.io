# Results

An operation that can fail for an expected, actionable reason needs a way to return that reason. [`Result<T>`](/docs/reference/standard/types/result/) contains either a successful `T` or an [`Error`](/docs/reference/standard/types/error/). The caller chooses whether to recover, propagate or present the error. A function returning a bare `T` cannot express this failure in its return value.

Use `Result` for ordinary operational outcomes, such as invalid data or unavailable resources. C++ exceptions remain appropriate where an exception-based interface is the established contract. `Result` does not represent an operation still running, cancellation, a process exit code or a programming fault. Use [`Completion`](/docs/standard/completion/) when cancellation is a distinct terminal outcome.

## Return a value or an error

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

#include <charconv>
#include <string_view>
#include <system_error>

constexpr auto invalid_count =
    vix::ErrorIdentity::define<"example.count">(1);

vix::Result<int> parse_count(std::string_view text)
{
    int count = 0;
    const auto parsed = std::from_chars(text.data(), text.data() + text.size(), count);
    if (parsed.ec != std::errc{} || parsed.ptr != text.data() + text.size() || count < 0)
    {
        return vix::Error(invalid_count, "count must be a non-negative integer");
    }
    return count;
}

int main()
{
    auto accepted = parse_count("12");
    auto rejected = parse_count("many");
    if (!accepted || rejected)
    {
        return 2;
    }
    return vix::print(accepted.value()) &&
           vix::print(rejected.error().message()) ? 0 : 1;
}
```

```console
$ vix main.cpp
12
count must be a non-negative integer
```

The program uses the C++ Standard Library for parsing and a Vix result for its public failure channel. Run it with `vix main.cpp`; see [direct source execution](/docs/toolchain/commands/run/). If a successful operation has no payload, return [`Result<void>::success()`](/docs/reference/standard/types/result-void/#success).

## Observe the active state

The explicit boolean conversion reports success. On success, [`value()`](/docs/reference/standard/types/result/#value) borrows the payload and [`take()`](/docs/reference/standard/types/result/#take) transfers it once. On failure, [`error()`](/docs/reference/standard/types/result/#error) borrows the error. Calling the wrong accessor, or reading a consumed value, violates the contract and terminates in Debug and Release. A result remains *successful* after `take()`, although its payload is unavailable.

The active value is stored in the result. Its exact size depends on `T` and the error representation; there is no general allocation-free or exception-free guarantee. Construction and movement of `T` follow `T`'s behavior. Concurrent const inspection requires the contained type to support it; moving or destroying the same result needs synchronization.

Continue with [ownership and lifetime](/docs/standard/results/ownership/), [propagation and recovery](/docs/standard/results/error-propagation/) and [C++ interoperability](/docs/standard/results/interoperability/). The [API reference](/docs/reference/standard/types/result/) lists exact overloads.
