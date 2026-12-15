# Results and errors

An operation can finish successfully or fail for a reason the caller may handle. [`Result<T>`](/docs/reference/standard/types/result/) represents those alternatives without requiring an exception for an ordinary operational failure. It contains exactly one `T` or one [`Error`](/docs/reference/standard/types/error/). [`Result<void>`](/docs/reference/standard/types/result-void/) uses `success()` when no value is needed. Neither represents pending work or cancellation.

## Return and inspect a result

A function can return a value directly on success or an `Error` on failure. The caller checks the explicit boolean conversion before accessing the active state.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

vix::Result<int> half(int value)
{
    constexpr auto odd = vix::ErrorIdentity::define<"example.number">(1);
    if (value % 2 != 0)
    {
        return vix::Error(odd, "number is odd");
    }
    return value / 2;
}

vix::Result<int> quarter(int value)
{
    auto first = half(value);
    if (!first)
    {
        return first.error();
    }
    return half(first.value());
}

int main()
{
    auto result = quarter(6);
    if (!result)
    {
        return vix::print(result.error().identity().domain(), result.error().message()) ? 0 : 1;
    }
    return vix::print(result.value()) ? 0 : 1;
}
```

```console
$ vix main.cpp
example.number number is odd
```

`quarter` propagates the lower-level error unchanged. A higher-level function can instead construct a new `Error` with a cause when its own identity adds useful context. There is no built-in `try` macro, `map`, or `and_then` in this API. Explicit checks show where recovery or propagation occurs.

`value()` and `error()` return references in lvalue contexts; the `&&` overloads support moving from an rvalue. [`take()`](/docs/reference/standard/types/result/#take) moves a successful value out once. A successful result still converts to `true` after `take()`, but the payload is consumed and cannot be read again. Invalid state access or a second take terminates in debug and release builds. `Result<T>` rejects `void`, reference, cv-qualified, array, and `Error` payload types; use the dedicated void specialization. Copy construction depends on the stored payload's copy support. Assignment is deleted. A move-only payload can live in a result. Unlike `std::expected`, this C++20 interface fixes the failure type to `vix::Error`, deletes assignment, provides no transformation helpers, and terminates on invalid state access; adapt code to those semantics instead of assuming interchangeable APIs.

## Error identities and context

An [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) contains a nonempty static domain and a nonzero code. `define<"domain">(code)` is evaluated at compile time. Compare both domain and code, or compare identities; message text is explanatory and may change. Error identities are ordinary runtime values, unrelated to Toolchain diagnostic labels such as [`error[R0000]`](/docs/diagnostics/R0000/).

**main.cpp**

```cpp
#include <vix/Error.hpp>
#include <vix/Print.hpp>

int main()
{
    constexpr auto invalid = vix::ErrorIdentity::define<"example.value">(1);
    const auto error = vix::Error(invalid, "invalid value").with_context({"field", "count"});
    return vix::print(error.identity().domain(), error.identity().code(), error.message(), error.contexts()[0].value) ? 0 : 1;
}
```

```console
$ vix main.cpp
example.value 1 invalid value count
```

An `Error` owns its message and context strings. `message()` and `contexts()` are borrowed views valid while the `Error` remains alive and unmodified. `cause()` is a nullable pointer to an immutable nested error; copies share the cause. `with_context()` on a const lvalue creates an enriched copy; on an rvalue it can enrich the moved error. A context is explanatory key/value data, not part of identity. Copying or enriching may allocate; Vix-controlled allocation exhaustion terminates instead of returning a partially formed error. Concurrent reads of an immutable object are safe, while mutation or moving the same object requires synchronization.

## Distinguish failure channels

A failed `Result` is a value the caller can inspect. A C++ exception follows exception handling rules; Vix does not automatically translate arbitrary exceptions into `Error`. A wrong-state `value()` call is invalid API usage and terminates. A process returning `1` reports a shell exit status, while a Vix Toolchain diagnostic describes construction or execution. Treat these as separate layers.

## Source code

- [Result.hpp — active value or error storage](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Result.hpp)
- [Error.hpp — owned message, context, and cause](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Error.hpp)
- [ErrorIdentity.hpp — compile-time domain and code](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/ErrorIdentity.hpp)

## Related documentation

- [`Result<T>` API](/docs/reference/standard/types/result/)
- [`Result<void>` API](/docs/reference/standard/types/result-void/)
- [`Error` API](/docs/reference/standard/types/error/)
- [Completion and cancellation](/docs/standard/completion-cancellation/)
- [Files error handling](/docs/domains/files/error-handling/)
