## Result: Exceptions and supported types {#exceptions-and-types}

`Result` makes *operational* failure explicit; it does not abolish C++ exceptions, compiler diagnostics or process termination. If a function throws before returning its Result, no Result is produced. If copying or moving `T` throws during construction, construction fails by exception rather than by a new `Error`. `take()` is `noexcept` only when `T` is nothrow move constructible; otherwise a throwing move leaves the value marked consumed and cannot be retried. The Result move constructor is conditionally `noexcept` according to the contained `std::variant<T, Error>`.

The Error type has a separate allocation policy: Vix-controlled diagnostic allocation exhaustion terminates rather than becoming an Error. Caller work performed before entering a Vix API follows ordinary C++ rules. Do not promise that a Result operation is universally exception-free or allocation-free.

### A throwing move {#exceptions-and-types--a-throwing-move}

This example requires C++ exceptions. The first move throws before a Result exists. The second throws during `take()`; the Result still reports success, but its value has been marked consumed. Do not retry `take()`.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

#include <stdexcept>
#include <utility>

struct ThrowingMove
{
    static inline bool throw_now = false;
    ThrowingMove() = default;
    ThrowingMove(const ThrowingMove &) = delete;
    ThrowingMove(ThrowingMove &&)
    {
        if (throw_now)
        {
            throw std::runtime_error("move failed");
        }
    }
};

int main()
{
    ThrowingMove initial;
    ThrowingMove::throw_now = true;
    try
    {
        [[maybe_unused]] vix::Result<ThrowingMove> missing(std::move(initial));
    }
    catch (const std::runtime_error &)
    {
        if (!vix::print("construction threw"))
        {
            return 1;
        }
    }
    ThrowingMove::throw_now = false;
    vix::Result<ThrowingMove> result(ThrowingMove{});
    ThrowingMove::throw_now = true;
    try
    {
        [[maybe_unused]] ThrowingMove value = result.take();
    }
    catch (const std::runtime_error &)
    {
        return vix::print("take threw; outcome success: ", static_cast<bool>(result)) ? 0 : 2;
    }
    return 3;
}
```

**Terminal**

```console
$ vix main.cpp
construction threw
take threw; outcome success:  true
```

The [direct source execution command](/docs/toolchain/commands/run/) runs this complete program.

### Type requirements {#exceptions-and-types--type-requirements}

| `T` | Result in Vix 3.0.2 |
| --- | --- |
| Scalar, `std::string`, custom value | Supported when the selected constructor can construct `T`. |
| Move-only resource owner | Supported through rvalue construction and movement; copying the Result is unavailable. |
| Type with potentially throwing move | Construction is possible when the selected operation is valid; `take()` may throw after marking consumed. |
| Reference, cv-qualified type, array, `Error` | Rejected by `static_assert`. |
| `void` | Use the distinct `Result<void>` specialization. |
| Type neither copyable nor movable | Do not assume support: construction and transfer need a viable operation. |
| Incomplete type | Do not instantiate a Result whose storage needs that type before it is complete. |

A copyable `T` permits copying an unconsumed Result. The copy constructor is defaulted and may be unavailable or may throw according to `T`. Neither copy nor move assignment exists. This avoids replacing an active alternative through an assignment that could break the two-state invariant when construction throws.

### Different failure channels {#exceptions-and-types--different-failure-channels}

| Event | What the caller observes |
| --- | --- |
| Function returns `Error` | Failed `Result`; recover according to its identity. |
| `T` constructor throws | C++ exception if the build and caller support it; no returned Result. |
| Invalid `value()`/`error()`/`take()` | Contract violation; process termination. |
| Forbidden `Result<T>` or deleted assignment | Compiler diagnostic; no program. |
| Program returns nonzero from `main()` | Process exit status chosen by the application. |

The stable Standard also compiles a Result contract probe with exceptions disabled. This does not make an exception-throwing `T` usable in such a build. See [contract violations](/docs/standard/results/#contract-violations).
