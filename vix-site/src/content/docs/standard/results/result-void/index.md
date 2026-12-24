## Result: Results without values {#result-void}

Initialization, validation and cleanup can succeed without producing a data value. A `void` return cannot explain an ordinary failure; a `bool` can signal failure but not identify it. [`Result<void>`](/docs/reference/standard/types/result-void/) expresses either success without a payload or failure with an [`Error`](/docs/reference/standard/types/error/).

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

constexpr auto invalid = vix::ErrorIdentity::define<"example.configuration">(1);

vix::Result<void> validate(int workers)
{
    if (workers <= 0)
    {
        return vix::Error(invalid, "workers must be positive");
    }
    return vix::Result<void>::success();
}

int main()
{
    auto good = validate(2);
    auto bad = validate(0);
    if (!good || bad)
    {
        return 1;
    }
    return vix::print("valid") && vix::print(bad.error().message()) ? 0 : 2;
}
```

**Terminal**

```console
$ vix main.cpp
valid
workers must be positive
```

The [direct source execution command](/docs/toolchain/commands/run/) runs this complete program.

`validate(2)` succeeds through [`success()`](/docs/reference/standard/types/result-void/#success). `validate(0)` returns an error. The caller checks both outcomes and accesses `error()` only on the failed result. The second terminal line comes from the error's diagnostic message; applications should classify errors by identity instead.

`Result<void>` has no `value()` and no `take()`. Its success state is a distinct alternative, not an empty object pretending to be a `T`. It cannot be default-constructed or assigned. Copy and move construction are available subject to the stored error's operations. Calling `error()` on success terminates. Prefer plain `void` when failure is not part of the function's return contract; use `Result<void>` when a caller must react to a Vix operational error.
