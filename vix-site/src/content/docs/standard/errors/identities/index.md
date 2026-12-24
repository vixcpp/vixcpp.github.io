## Error identities {#identities}

An [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) is a domain string and a nonzero `std::uint32_t` code. The code has meaning **within** its domain: code `1` in `example.config` is distinct from code `1` in `example.files`. The domain is a compile-time literal, and the identity retains a view of static storage for the program's lifetime.

```text
ErrorIdentity
├── domain: "example.config"
└── code:   1
```

[`define<Domain>(code)`](/docs/reference/standard/types/erroridentity/#define) is `consteval`: a runtime code cannot define an identity. An empty literal and a code that becomes zero after conversion to `std::uint32_t` are rejected at compile time. The API checks no broader domain grammar. An embedded NUL is retained in the string view; avoid it in published names because text-oriented consumers may treat it differently. Conversion of negative or oversized integers follows C++ integral conversion rules before the zero check. Validate constants as the intended `std::uint32_t` values.

**main.cpp**

```cpp
#include <vix/ErrorIdentity.hpp>
#include <vix/Print.hpp>

#include <string>

constexpr auto missing = vix::ErrorIdentity::define<"example.config">(1);
constexpr auto invalid = vix::ErrorIdentity::define<"example.config">(2);
constexpr auto other = vix::ErrorIdentity::define<"example.files">(1);

static_assert(missing.domain() == "example.config");
static_assert(missing.code() == 1);

int main()
{
    const bool same = missing == vix::ErrorIdentity::define<"example.config">(1);
    const bool different_code = missing == invalid;
    const bool different_domain = missing == other;
    return vix::print(std::string("same=") + (same ? "true" : "false") +
                      " different_code=" + (different_code ? "true" : "false") +
                      " different_domain=" + (different_domain ? "true" : "false")) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
same=true different_code=false different_domain=false
```

`same` compares both components; the other comparisons return false. The two identities using code `1` remain distinct. A successful [`vix::print()`](/docs/reference/standard/functions/print/) writes the observed line to stdout.

`ErrorIdentity` has no default constructor and no success state. It can be copied and assigned like an ordinary value. Comparison with `operator==` is `constexpr`; C++20 can also use the synthesized `!=`. The public interface supplies no ordering, hashing or global registry. Library authors should document and preserve each published domain/code meaning. See [defining domains](/docs/standard/errors/#defining-domains) for a library layout.

### Definitions rejected at compilation {#identities--definitions-rejected-at-compilation}

The following are **separate invalid excerpts**, not one runnable program:

```cpp
vix::ErrorIdentity::define<"">(1);         // Empty domain.
vix::ErrorIdentity::define<"example">(0);  // Zero code.
vix::ErrorIdentity identity;                // Deleted default constructor.
```

GCC 13 reported these diagnostic excerpts in separate compilation probes:

```text
error: static assertion failed: ErrorIdentity domain must not be empty.
error: call to non-‘constexpr’ function ‘void std::terminate()’
error: use of deleted function ‘vix::ErrorIdentity::ErrorIdentity()’
```

The exact wording and source locations depend on the compiler. A nonconstant code is also rejected because `define()` is `consteval`. The code is converted to `std::uint32_t` before the zero test: `-1` is accepted as `UINT32_MAX`, while `4294967296ULL` converts to zero and is rejected on the tested C++20 implementations. An embedded NUL in the literal was accepted by both tested compilers; it is unsuitable for a domain intended for ordinary textual interchange.
