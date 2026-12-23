# Define error identities

An [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) combines a domain string and a numeric code. The domain is a nonempty static literal supplied to the `consteval` [`define`](/docs/reference/standard/types/erroridentity/#define) template; the code is a nonzero `std::uint32_t` value. Empty domains and zero codes fail constant evaluation. The identity's domain view refers to static storage and needs no separate owner.

**main.cpp**

```cpp
#include <vix/Error.hpp>
#include <vix/Print.hpp>

namespace record_error
{
    inline constexpr auto missing_name =
        vix::ErrorIdentity::define<"example.record">(1);
    inline constexpr auto invalid_count =
        vix::ErrorIdentity::define<"example.record">(2);
}

int main()
{
    const vix::Error failure(record_error::missing_name, "name is required");
    if (failure.identity() == record_error::missing_name)
    {
        return vix::print(failure.message()) ? 0 : 1;
    }
    return 2;
}
```

```console
$ vix main.cpp
name is required
```

The library keeps its codes together and compares the complete identity. Code `1` in a different domain is a different error. Document the meaning and triggering conditions of each code in your library's public API. Do not parse a message to decide how to recover.

Vix's built-in [input identities](/docs/reference/standard/errors/) use the `vix.input` domain. An application domain need not use that prefix. Vix does not globally allocate domains or codes, so a library author should choose a specific domain and maintain its code table across versions. [`Error`](/docs/standard/errors/) adds presentation and [causes](/docs/standard/errors/context-and-causes/) without changing identity.
