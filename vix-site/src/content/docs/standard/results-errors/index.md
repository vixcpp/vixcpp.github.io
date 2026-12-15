# Results and errors

`<vix/Result.hpp>`, `<vix/Error.hpp>`, and `<vix/ErrorIdentity.hpp>` define the Standard's synchronous failure contract. A `vix::Result<T>` contains either a `T` or a `vix::Error`; `Result<void>::success()` represents success without a value. A result cannot be default constructed. Check its explicit `operator bool()` before observing `value()` or `error()`.

```cpp
#include <vix/Result.hpp>

vix::Result<int> read_count(bool available)
{
    constexpr auto missing = vix::ErrorIdentity::define<"example.count">(1);
    if (!available)
    {
        return vix::Error(missing, "count unavailable");
    }
    return 42;
}

int main()
{
    auto count = read_count(true);
    if (!count)
    {
        return 1;
    }
    return count.value() == 42 ? 0 : 2;
}
```

`value()` borrows the stored value for as long as the result remains alive. `take()` moves it out once; the result still reports success afterwards, but accessing the consumed value again violates the contract. Reading `error()` on success or `value()` on failure also violates the contract and terminates the process. These are programmer faults, not recoverable operational errors. Copy construction is available when the stored type can be copied; assignment is deliberately unavailable.

## Stable error identity

`ErrorIdentity::define<"domain">(code)` is a compile-time definition with a nonempty domain and nonzero numeric code. Compare its `domain()` and `code()`, or compare identities directly. The identity, rather than the diagnostic message, is the stable programmatic meaning. An `Error` may additionally carry a message, key/value contexts, and an immutable cause. `with_context()` adds context without changing identity. When translating a lower-level failure into a higher-level domain, retain the original as the cause instead of discarding it.

An `Error` is never success. `Result` does not represent pending work or cancellation; [Completion](/docs/standard/completion-cancellation/) does. Vix.cpp-controlled allocation exhaustion while copying or enriching error diagnostics terminates instead of manufacturing an incomplete `Error`. Concurrent const observation of an immutable error is safe; moving or mutating the same object requires synchronization.
