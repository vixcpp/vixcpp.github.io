## Context and causes {#context-and-causes}

An identity describes the kind of failure; a [`Context`](/docs/reference/standard/types/error-context/) records a circumstance. `Context` is a pair of owned strings, `key` and `value`. [`with_context()`](/docs/reference/standard/types/error/#with-context) appends an entry without changing identity or cause. [`contexts()`](/docs/reference/standard/types/error/#contexts) exposes an ordered, borrowed span. It is a sequence, not a map: duplicate keys and empty values are retained, and no lookup or uniqueness rule is supplied.

**main.cpp**

```cpp
#include <vix/Error.hpp>
#include <vix/Print.hpp>

#include <string>
#include <utility>

int main()
{
    constexpr auto invalid = vix::ErrorIdentity::define<"example.config">(1);
    const vix::Error original(invalid, "invalid configuration");
    auto enriched = original.with_context({"field", "threads"});
    enriched = std::move(enriched).with_context({"field", "workers"});
    enriched = std::move(enriched).with_context({"detail", ""});
    if (!original.contexts().empty() || enriched.identity() != invalid) return 2;
    for (const auto &entry : enriched.contexts())
    {
        if (!vix::print(entry.key + "=" + entry.value)) return 1;
    }
    return 0;
}
```

**Terminal**

```console
$ vix main.cpp
field=threads
field=workers
detail=
```

The lvalue overload `with_context(Context) const &` copies the original before appending. The rvalue overload `with_context(Context) &&` appends to a movable error and returns it by move. These expressions may allocate; the latter is not a universal no-allocation shortcut. The output preserves insertion order and duplicate `field` keys.

### A cause answers a different question {#context-and-causes--a-cause-answers-a-different-question}

When a configuration operation fails *because* file access failed, create a higher-level `Error` with its own identity and pass the file error as a cause. [`has_cause()`](/docs/reference/standard/types/error/#has-cause) detects presence; [`cause()`](/docs/reference/standard/types/error/#cause) returns a nullable borrowed pointer.

```text
example.config:1  cannot load configuration
└── example.files:1  permission denied
```

**main.cpp**

```cpp
#include <vix/Error.hpp>
#include <vix/Print.hpp>

#include <string>
#include <utility>

int main()
{
    constexpr auto denied = vix::ErrorIdentity::define<"example.files">(1);
    constexpr auto load_failed = vix::ErrorIdentity::define<"example.config">(1);
    const vix::Error file_error(denied, "permission denied");
    const vix::Error config_error(load_failed, "cannot load configuration", file_error);
    if (!config_error.has_cause() || config_error.cause()->identity() != denied) return 2;
    if (!vix::print(std::string(config_error.message()))) return 1;
    return vix::print(std::string(config_error.cause()->message())) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
cannot load configuration
permission denied
```

The outer `identity()` is `example.config:1`; it never automatically becomes the cause's identity. Each `Error` has at most one direct cause, so multiple layers form a chain, not a collection of independent failures. Copies share an immutable cause, while messages and contexts are copied by value. Keep the owning outer error alive while inspecting a cause pointer. Continue to [propagation and enrichment](/docs/standard/errors/#propagation-and-enrichment).
