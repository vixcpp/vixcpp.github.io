# Error identity

An [`ErrorIdentity`](/docs/reference/standard/types/ErrorIdentity/) identifies a kind of operational failure independently of its diagnostic message. It consists of a domain and a non-zero numeric code. Two identities are equal when both values are equal.

The type is declared in `<vix/ErrorIdentity.hpp>` and belongs to the `vix` namespace. It represents errors only; there is no default identity and no identity representing success.

## Defining identities

Use [`ErrorIdentity::define()`](/docs/reference/standard/types/ErrorIdentity/define/) to define an identity at compile time. The domain is a template argument and the code is a `std::uint32_t` argument.

```cpp
#include <vix/ErrorIdentity.hpp>

namespace config_error
{
    inline constexpr auto missing_setting =
        vix::ErrorIdentity::define<"example.config">(1);

    inline constexpr auto invalid_setting =
        vix::ErrorIdentity::define<"example.config">(2);
}
```

These declarations can be placed in a public header when callers need to distinguish the failures returned by a library. `inline constexpr` permits the definitions to appear in multiple translation units without requiring a separate definition in a source file.

`define()` is a `consteval` function. Every invocation must be evaluated at compile time, even if the resulting identity is stored in a non-constant variable. A runtime string or a code obtained from an external response cannot be passed directly to it.

The domain must not be empty and the code must not be zero. The following declarations are intentionally ill-formed and should be compiled separately when checking the restrictions:

```cpp
#include <vix/ErrorIdentity.hpp>

constexpr auto empty_domain = vix::ErrorIdentity::define<"">(1);
```

```cpp
#include <vix/ErrorIdentity.hpp>

constexpr auto zero_code = vix::ErrorIdentity::define<"example.config">(0);
```

Both definitions fail during compilation. They do not construct an invalid identity or return an operational error. Zero is not available as a success code within this type.

The valid numeric code range is 1 through 4,294,967,295, inclusive, after conversion to `std::uint32_t`. The function checks the converted value, not the original integer expression. Use constants in the representable range rather than relying on implicit narrowing or unsigned conversion.

## Domains and code assignment

A domain identifies the namespace in which a numeric code has meaning. Different domains may assign the same number to unrelated failures.

For example, `example.config` and `example.storage` may both assign code 1 without producing equal identities. Within a single domain, each distinct failure must have a distinct code.

Standard does not allocate codes or maintain a registry of domains. It cannot determine whether two independent definitions use the same pair of values for different meanings. The library or application that owns a domain is responsible for preventing such collisions.

Choose domain names that identify their owner and component. The dotted names used here are a naming convention, not a grammar enforced by `ErrorIdentity`. The implementation does not normalize case, validate UTF-8 or reject embedded NUL characters in a non-empty domain literal. For public identities, use non-empty, unambiguous textual names without control characters. Domain comparisons are case-sensitive.

## Observing and comparing identities

[`domain()`](/docs/reference/standard/types/ErrorIdentity/domain/) returns the domain as a `std::string_view`. [`code()`](/docs/reference/standard/types/ErrorIdentity/code/) returns its numeric code as a `std::uint32_t`. Both observers are `constexpr` and `noexcept`.

Equality is defined by the domain contents and numeric code, not the address of the domain string or the location of the definition. The comparison is also available in constant expressions.

```cpp
#include <vix/ErrorIdentity.hpp>

constexpr auto missing =
    vix::ErrorIdentity::define<"example.config">(1);
constexpr auto same =
    vix::ErrorIdentity::define<"example.config">(1);
constexpr auto invalid =
    vix::ErrorIdentity::define<"example.config">(2);
constexpr auto unavailable =
    vix::ErrorIdentity::define<"example.storage">(1);

static_assert(missing == same);
static_assert(missing != invalid);
static_assert(missing != unavailable);
static_assert(missing.domain() == "example.config");
static_assert(missing.code() == 1);
static_assert(vix::ErrorIdentity::define<"example.config">(4294967295u).code()
              == 4294967295u);

int main()
{
    return 0;
}
```

An identity can be copied as an ordinary value. Standard does not define an ordering or provide a hash specialization for it in this header. If an application needs an ordered or hashed index, it can define a policy using both the domain and the code.

## Using identities to handle errors

An [`Error`](/docs/standard/errors/error/) contains an identity and may also carry a message, context and an underlying cause. Compare `Error::identity()` with a known identity when selecting recovery behavior; do not compare the message.

The following program treats an absent optional configuration setting differently from an invalid setting. The identities belong to the example application, not to the predefined errors of Vix.

```cpp
#include <vix/Error.hpp>
#include <vix/Print.hpp>
#include <vix/Result.hpp>

namespace config_error
{
    inline constexpr auto missing_setting =
        vix::ErrorIdentity::define<"example.config">(1);

    inline constexpr auto invalid_setting =
        vix::ErrorIdentity::define<"example.config">(2);
}

vix::Result<int> read_batch_size()
{
    return vix::Error{
        config_error::missing_setting,
        "No batch size was specified."
    };
}

int main()
{
    const auto result = read_batch_size();

    if (!result)
    {
        const auto& error = result.error();

        if (error.identity() == config_error::missing_setting)
            return vix::print("Using default batch size:", 64) ? 0 : 1;

        if (!vix::print(error.message()))
            return 1;

        return 2;
    }

    return vix::print("Batch size:", result.value()) ? 0 : 1;
}
```

Save the program as `main.cpp` and run it with Vix:

```sh
vix run main.cpp
```

Expected output:

```text
Using default batch size: 64
```

Changing the message associated with `missing_setting` does not change the recovery decision. Returning `invalid_setting` instead takes the error-reporting branch. A successful result takes the final branch. The example writes to stdout and requires a target on which [Print](/docs/standard/input-output/print/) is available. The example's process exit statuses are independent of the numeric error identities.

## Storage and lifetime

The domain is stored as a view of the static template parameter object associated with its definition. It is not copied into a dynamically allocated string when an identity is constructed or copied. The returned view refers to static storage and remains valid for the lifetime of the program, even after the particular identity object used to obtain it has been destroyed.

The numeric code is stored by value. Observing or comparing identities does not allocate diagnostic storage. Comparing identities involves comparing their domain strings as well as their codes, so it should not be described as a constant-time integer comparison independent of domain length.

A domain view is a length-aware string, not an owning string. Preserve its length when passing it to another interface. Do not use pointer equality to identify domains or interpret the in-memory representation of an identity as a serialized format.

## Compatibility

Once an identity is published, its domain, numeric code and meaning must remain stable. Renaming a domain, reassigning a code or reusing an old pair for a different failure can break recovery logic in existing applications. Diagnostic messages may change without changing the identity.

When introducing a new kind of failure, assign a new code in the appropriate domain. Keep the previous assignments reserved if they are part of a published interface. This is a contract maintained by the owner of the domain, not a compatibility mechanism enforced by the compiler.

`ErrorIdentity` does not itself define a wire format, a persistent representation, a mapping from operating-system error numbers or an application exit-status policy. A library translating external failures should select a published identity and retain relevant native information separately in the diagnostic message, context or cause.

## See also

- [Error](/docs/standard/errors/error/) — the diagnostic value associated with an identity.
- [Context and causes](/docs/standard/errors/context-and-causes/) — retaining diagnostic information.
- [Error propagation](/docs/standard/errors/error-propagation/) — handling and translating failures between layers.
- [ErrorIdentity API reference](/docs/reference/standard/types/ErrorIdentity/) — public declarations and member functions.
