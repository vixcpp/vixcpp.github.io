# Input and output

`<vix/Print.hpp>` provides `vix::print(...)` for supported values and containers. It writes to standard output with a mutex around one call, stages output in bounded chunks, and returns `bool` to report whether writing succeeded. A successful call does not mean a remote consumer has processed the bytes. The formatter is intentionally limited; a type without a supported formatter is rejected during compilation rather than printed through an invented representation.

```cpp
#include <vix/Print.hpp>

int main()
{
    if (!vix::print("ready", 3))
    {
        return 1;
    }
    return 0;
}
```

`<vix/Input.hpp>` provides `vix::input()` for a line and typed `vix::input<T>()` for supported token types: `std::string`, selected signed and unsigned integer types, `float`, and `double`. The prompt overload writes the prompt before reading. Read failures use `Result<T>` with identities in the `vix.input` domain: end of input, invalid syntax, numeric range, read failure, prompt failure, and resource limit. A line is bounded to 1 MiB; exceeding that bound reports `resource_limit` after retiring the rest of the line. Type parsing requires the whole token to match the requested type.

Input and Print coordinate access to standard streams within their own contracts, but they do not turn arbitrary external writes to `stdout` into one atomic transaction. `Input.hpp` currently rejects Android and WASI builds at compile time pending stdin and Print synchronization qualification. This limitation is specific to Input; it does not classify the whole Standard as unavailable on those targets.
