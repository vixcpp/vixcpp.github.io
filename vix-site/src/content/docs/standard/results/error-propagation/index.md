## Result: Error propagation and recovery {#error-propagation}

<span id="error-propagation--propagate-and-recover-from-errors"></span>

A lower-level operation may fail for a reason the current function cannot resolve. Check the result first, then return its [`Error`](/docs/reference/standard/types/error/) through the caller's own `Result`. The constructor from `Error` is implicit; no propagation macro is required.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

constexpr auto invalid = vix::ErrorIdentity::define<"example.quantity">(1);

vix::Result<int> parse_quantity(int value)
{
    if (value < 0)
    {
        return vix::Error(invalid, "quantity is negative");
    }
    return value;
}

vix::Result<int> double_quantity(int value)
{
    auto parsed = parse_quantity(value);
    if (!parsed)
    {
        return parsed.error();
    }
    return parsed.value() * 2;
}

int main()
{
    auto good = double_quantity(4);
    auto bad = double_quantity(-1);
    if (!good || bad || bad.error().identity() != invalid)
    {
        return 1;
    }
    return vix::print(good.value()) && vix::print(bad.error().message()) ? 0 : 2;
}
```

**Terminal**

```console
$ vix main.cpp
8
quantity is negative
```

The [direct source execution command](/docs/toolchain/commands/run/) runs this complete program.

The failed path never multiplies the value. `return parsed.error();` copies the Error and preserves its identity. For a temporary or a Result no longer needed, `return std::move(parsed).error();` can select the rvalue overload and move the Error into the new Result; do not inspect the moved-from error payload. The success path uses a borrowed integer.

### Translate while retaining the cause {#error-propagation--translate-while-retaining-the-cause}

A higher-level setup operation can expose its own identity while preserving a lower-level storage failure as the cause. Context adds a diagnostic field without changing the new identity.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

constexpr auto storage_failed = vix::ErrorIdentity::define<"example.storage">(1);
constexpr auto setup_failed = vix::ErrorIdentity::define<"example.setup">(1);

vix::Result<int> read_storage()
{
    return vix::Error(storage_failed, "storage unavailable");
}

vix::Result<int> initialize()
{
    auto read = read_storage();
    if (!read)
    {
        return vix::Error(setup_failed, "initialization failed", read.error())
            .with_context({"component", "settings"});
    }
    return read.take();
}

int main()
{
    auto result = initialize();
    if (result)
    {
        return 1;
    }
    const auto &error = result.error();
    return vix::print("setup failure: ", error.identity() == setup_failed) &&
           vix::print("storage cause: ", error.cause() && error.cause()->identity() == storage_failed) ? 0 : 2;
}
```

**Terminal**

```console
$ vix main.cpp
setup failure:  true
storage cause:  true
```

### Decide at the responsible layer {#error-propagation--decide-at-the-responsible-layer}

- **Propagate** when the caller can decide what to do. Keep the same identity when it remains part of your public contract.
- **Enrich** with [`with_context()`](/docs/reference/standard/types/error/#with-context) for useful diagnostics such as an input field; identity stays the same.
- **Translate** at an abstraction boundary when the higher layer owns a different public identity. Preserve the original as a [cause](/docs/standard/errors/#context-and-causes).
- **Recover locally** when an expected fallback is valid, such as using a default configuration. Do not propagate a failure that you have handled.
- **Stop** when no safe recovery exists; the entry point can report the error and return a process exit code.

```text
parse input → Result<int> failure
                 │ check !result
                 ├─ recover here → continue with fallback
                 └─ return Error → caller's Result<U> failure
```

The diagnostic message is for people; compare [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) values in program logic. An exception thrown before a Result is returned does not pass through this failure channel automatically. See [composing operations](/docs/standard/results/#composing-operations) and [Error context and causes](/docs/standard/errors/#context-and-causes).
