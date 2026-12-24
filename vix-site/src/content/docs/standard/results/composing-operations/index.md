## Result: Composing operations {#composing-operations}

Dependent operations need an explicit order. If an early step fails, do not run later steps that require its value. For Vix 3.0.2, write the checks directly: `Result` has no `map()`, `and_then()`, `or_else()` or built-in propagation macro.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

constexpr auto invalid = vix::ErrorIdentity::define<"example.pipeline">(1);

vix::Result<int> read(int input)
{
    if (input < 0)
    {
        return vix::Error(invalid, "input rejected");
    }
    if (!vix::print("read"))
    {
        return vix::Error(invalid, "output failed");
    }
    return input;
}

vix::Result<int> transform(int value)
{
    if (!vix::print("transform"))
    {
        return vix::Error(invalid, "output failed");
    }
    return value + 1;
}

vix::Result<int> process(int input)
{
    auto first = read(input);
    if (!first)
    {
        return first.error();
    }
    auto second = transform(first.value());
    if (!second)
    {
        return second.error();
    }
    return second.take();
}

int main()
{
    auto accepted = process(5);
    auto rejected = process(-1);
    if (!accepted || rejected)
    {
        return 1;
    }
    return vix::print("result: ", accepted.take()) && vix::print(rejected.error().message()) ? 0 : 2;
}
```

**Terminal**

```console
$ vix main.cpp
read
transform
result:  6
input rejected
```

The [direct source execution command](/docs/toolchain/commands/run/) runs this complete program.

The terminal proves the order. The successful call prints `read`, then `transform`, then `result: 6`. The rejected call prints only `input rejected` at the end; its `read()` step returns before printing, and `transform()` is never invoked. If `transform()` failed instead, `process()` would return that error and skip `take()`. The explicit branch is also the place to choose a fallback.

### Independent work and recovery {#composing-operations--independent-work-and-recovery}

For independent operations, invoke both and inspect both results before combining them; a fail-fast chain intentionally skips later operations. For a recoverable error, compare its identity and construct a documented fallback value. For a nonrecoverable error, preserve or translate it rather than pretending the operation succeeded. A validation step returning [`Result<void>`](/docs/standard/results/#result-void) can precede construction of an owned object; check its status before starting construction.

```cpp
// Fragment: each function has an application-defined Result return type.
auto configuration = validate_configuration(input);
if (!configuration)
{
    return configuration.error();
}
auto resource = create_resource(input);
if (!resource)
{
    return resource.error();
}
return resource.take();
```

The fragment shows control flow, not an invented Vix API: `validate_configuration` and `create_resource` are application functions. The [propagation guide](/docs/standard/results/#error-propagation) explains when to keep an identity or create a new one.
