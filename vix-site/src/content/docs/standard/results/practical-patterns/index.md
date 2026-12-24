## Result: Practical patterns {#practical-patterns}

Native tools often combine validation, construction and recovery. Keep each operation's contract narrow: a parser returns a parsed value or a parse error; a resource factory returns an owner or a creation error; the top-level program decides whether to retry, choose a fallback, or report a failure.

### Validate before constructing {#practical-patterns--validate-before-constructing}

```cpp
// Fragment: application-defined functions and identities.
auto checked = validate_settings(settings);
if (!checked)
{
    return checked.error();
}
auto engine = create_engine(settings);
if (!engine)
{
    return engine.error();
}
return engine.take();
```

The first function may return `Result<void>`; no payload is required for a successful validation. The second may return `Result<std::unique_ptr<Engine>>`. Only construct the engine after validation. The fragment names application functions, not Vix library APIs.

### A local fallback {#practical-patterns--a-local-fallback}

The missing optional setting is a known case, so `choose_setting()` turns only that identity into a successful default. Other failures would propagate.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

constexpr auto missing = vix::ErrorIdentity::define<"example.settings">(1);

vix::Result<int> read_setting(bool exists)
{
    if (!exists)
    {
        return vix::Error(missing, "optional setting is absent");
    }
    return 4;
}

vix::Result<int> choose_setting(bool exists)
{
    auto found = read_setting(exists);
    if (found)
    {
        return found.take();
    }
    if (found.error().identity() == missing)
    {
        return 2;
    }
    return found.error();
}

int main()
{
    auto configured = choose_setting(true);
    auto defaulted = choose_setting(false);
    if (!configured || !defaulted)
    {
        return 1;
    }
    return vix::print("configured: ", configured.take()) &&
           vix::print("defaulted: ", defaulted.take()) ? 0 : 2;
}
```

**Terminal**

```console
$ vix main.cpp
configured:  4
defaulted:  2
```

The [direct source execution command](/docs/toolchain/commands/run/) runs this complete program.

### Recover from an expected failure {#practical-patterns--recover-from-an-expected-failure}

A command-line tool can treat a missing *optional* configuration file as a valid default, while still propagating parse errors or permission failures. Compare the complete ErrorIdentity of the missing-file case. Construct a new success value for the default; do not inspect `value()` on the failed result. For a compiler, one malformed source file may be reported and processing may continue with others. For a system utility, a failed privileged operation may require stopping. These are application policies, not automatic behaviors of Result.

For a complete, runnable sequence with observable order, use [composing operations](/docs/standard/results/#composing-operations). For ownership of returned resources, use [ownership](/docs/standard/results/#ownership). The [limitations](/docs/standard/results/#guarantees-and-limitations) help decide whether Result is the right type at an API boundary.
