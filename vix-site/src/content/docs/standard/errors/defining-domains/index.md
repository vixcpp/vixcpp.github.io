## Defining error domains {#defining-domains}

A library needs a vocabulary its callers can recognize without parsing messages. Start with one identity, then assign a distinct code for each meaning in the same domain. Put public identities in a header so every translation unit uses the same definitions.

**Header excerpt — `config_errors.hpp`:**

```cpp
#include <vix/ErrorIdentity.hpp>

namespace config_errors
{
    inline constexpr auto invalid_format = vix::ErrorIdentity::define<"example.config">(1);
    inline constexpr auto missing_value = vix::ErrorIdentity::define<"example.config">(2);
}
```

The namespace organizes C++ names; the literal is the error domain used for equality. A second component may define `example.files` code `1` without colliding with `example.config` code `1`. If two components accidentally publish the **same** domain and code for different meanings, Vix treats them as equal. There is no global reservation or collision detector.

Choose a domain specific to the application or library, keep a code table in its public documentation, and do not reuse a published code for a new meaning. These conventions are author responsibilities, not additional checks performed by [`define()`](/docs/reference/standard/types/erroridentity/#define). An identity is not a cryptographic origin proof. Use [comparison and handling](/docs/standard/errors/#handling) to make a decision based on the full identity.
