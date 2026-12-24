## Result: Interoperability with C++ {#interoperability}

<span id="interoperability--result-and-c-error-handling"></span>

[`Result<T>`](/docs/reference/standard/types/result/) is a C++20 interface with [`vix::Error`](/docs/reference/standard/types/error/) as its fixed failure type. Keep the source abstraction's meaning when crossing an API boundary; there is no built-in conversion to or from other result-like types.

| C++ facility | Meaning and adaptation |
| --- | --- |
| `std::optional<T>` | Represents optional presence. Wrap an empty optional as a *successful payload* if absence is valid; create an Error if absence is a failure in your contract. |
| `std::variant<A, B>` | Represents several alternatives chosen by the application; it has no built-in Vix failure identity. |
| `std::unique_ptr<T>` | Move-only owner can be a success payload; `take()` transfers the owner once. |
| `std::shared_ptr<T>` | Copies share a pointee; Result copies do not provide synchronization for pointee mutation. |
| `std::string_view` | Borrowed characters require a lifetime independent of Result. |
| `std::error_code` | Map each meaningful code explicitly to an application ErrorIdentity; do not use diagnostic text for identity. |
| C++ exceptions | Catch only where a defined policy can translate or recover; Result does not catch them for you. |
| `std::expected<T, E>` (C++23) | Generic error type and different access/assignment semantics; explicitly adapt `E` and consumption policy. |

[`std::expected::value()`](https://en.cppreference.com/cpp/utility/expected/value) has different invalid-access behavior from Vix Result; code must not assume the two are interchangeable. Do not require C++23 merely to use Vix Standard. If a third-party interface consistently uses exceptions or `std::expected`, it may be simpler to keep that contract and adapt at a deliberate boundary.

### Presence is a separate choice {#interoperability--presence-is-a-separate-choice}

This complete program treats an empty optional as successful in one API and as an error in another. Both choices are valid when documented.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

#include <optional>

constexpr auto missing = vix::ErrorIdentity::define<"example.optional">(1);

vix::Result<int> require_number(std::optional<int> number)
{
    if (!number)
    {
        return vix::Error(missing, "number is required");
    }
    return *number;
}

int main()
{
    vix::Result<std::optional<int>> absent = std::optional<int>{};
    auto required = require_number(std::nullopt);
    if (!absent || required || required.error().identity() != missing)
    {
        return 1;
    }
    return vix::print("optional payload present: ", absent.value().has_value()) &&
           vix::print("required number: ", required.error().message()) ? 0 : 2;
}
```

**Terminal**

```console
$ vix main.cpp
optional payload present:  false
required number:  number is required
```

The [direct source execution command](/docs/toolchain/commands/run/) runs this complete program.

### Adapt an optional value {#interoperability--adapt-an-optional-value}

```cpp
// Fragment: missing is an application-defined ErrorIdentity.
vix::Result<int> require_number(std::optional<int> number)
{
    if (!number)
    {
        return vix::Error(missing, "number is required");
    }
    return *number;
}
```

This fragment is not a standalone program; it shows the semantic choice. For an API where absence is normal, `Result<std::optional<int>>` could instead return an empty optional as success. See [success and failure](/docs/standard/results/#success-and-failure).
