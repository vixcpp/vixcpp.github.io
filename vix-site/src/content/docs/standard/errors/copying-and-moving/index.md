## Copying and moving errors {#copying-and-moving}

`Error` is copy constructible, move constructible, copy assignable and move assignable. Its move constructor and move assignment are declared `noexcept`; its copy operations are not. Unlike [`Result<T>`](/docs/reference/standard/types/result/), `Error` supports assignment.

**main.cpp**

```cpp
#include <vix/Error.hpp>
#include <vix/Print.hpp>

#include <string>
#include <utility>

int main()
{
    constexpr auto low = vix::ErrorIdentity::define<"example.low">(1);
    constexpr auto high = vix::ErrorIdentity::define<"example.high">(1);
    vix::Error first(high, "first", vix::Error(low, "root"));
    first = std::move(first).with_context({"step", "one"});
    vix::Error second = first;
    second = std::move(second).with_context({"step", "two"});
    if (first.contexts().size() != 1 || second.contexts().size() != 2 || first.cause() != second.cause()) return 2;
    vix::Error assigned(high);
    assigned = second;
    if (assigned.contexts().size() != 2 || assigned.cause() != second.cause()) return 3;
    return vix::print(std::string("first=") + std::to_string(first.contexts().size()) +
                      " second=" + std::to_string(second.contexts().size())) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
first=1 second=2
```

`second` starts with a copy of `first`: both hold equal identity, message and one context. Appending to `second` leaves `first` with one entry. The observed pointer equality confirms shared cause storage in this implementation, but callers should rely on the public ownership/lifetime contract rather than pointer identity. Copy assignment gives `assigned` two contexts. The copy operation duplicates message and context strings; it retains shared ownership of the immutable cause rather than deep-copying the cause chain.

Moving transfers available resources to another `Error`; do not assume that every moved-from string is empty. The moved-from object remains destructible and can be assigned a new `Error`, but do not inspect its diagnostic content as though it were unchanged. Any view obtained from the destination or source before an assignment or move may be invalid afterward. A copy of a `Context` also copies its two strings.

Copy construction and assignment can allocate. Vix's controlled allocations that fail with `std::bad_alloc` terminate; caller-side construction and other exceptions follow their own rules. See [memory and performance](/docs/standard/errors/#memory-and-performance) and the exact [special members](/docs/reference/standard/types/error/#copy-move).
