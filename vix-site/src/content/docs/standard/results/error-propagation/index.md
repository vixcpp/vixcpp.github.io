# Propagate and recover from errors

A failed [`Result<T>`](/docs/reference/standard/types/result/) is a value. A caller may handle its [`Error`](/docs/reference/standard/types/error/), pass that error to its own caller, or translate it into a higher-level identity. The choice belongs at the layer that understands what the failure means.

For example, a data-processing library can reject an invalid record while a command-line application decides whether to skip that record or stop. Returning the original error preserves its identity. Wrap it with a [cause](/docs/standard/errors/context-and-causes/) when a different layer needs a different identity; do not add a cause merely to repeat the same message.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

#include <string_view>

constexpr auto missing_field =
    vix::ErrorIdentity::define<"example.record">(1);

vix::Result<std::string_view> require_name(std::string_view name)
{
    if (name.empty())
    {
        return vix::Error(missing_field, "name is missing");
    }
    return name;
}

vix::Result<void> validate_record(std::string_view name)
{
    auto checked = require_name(name);
    if (!checked)
    {
        return checked.error().with_context({"field", "name"});
    }
    return vix::Result<void>::success();
}

int main()
{
    auto accepted = validate_record("Ada");
    if (!accepted || !vix::print("Record accepted"))
    {
        return 1;
    }
    auto rejected = validate_record("");
    if (!rejected && rejected.error().identity() == missing_field)
    {
        return vix::print("Provide a name") ? 0 : 1;
    }
    return 2;
}
```

```console
$ vix main.cpp
Record accepted
Provide a name
```

The `std::string_view` payload borrows its input; the caller must keep the original characters alive. The error instead owns its message and context. A failed `Result<void>` has an error but no value accessor. The example recovers by comparing the complete identity, not the message.

There is no built-in `try` macro, `map` or `and_then` in Vix 3.0.2 `Result`. Write explicit checks or define a helper with its own documented ownership rules. A C++ exception from code you call is not automatically converted into a Vix error. Invalid result access is a contract violation that terminates, not another recoverable error. See [error mechanisms](/docs/standard/errors/) and the [Result API](/docs/reference/standard/types/result/).
