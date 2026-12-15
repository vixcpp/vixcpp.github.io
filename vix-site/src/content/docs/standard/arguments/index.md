# Program arguments

`<vix/Args.hpp>` offers a nonowning view of the arguments supplied to `main`. Call `vix::args(argc, argv)` while the original `argv` storage remains alive. `Arguments::program()` observes the program name, `size()` counts the following arguments, and `operator[]` and iterators expose them as `std::string_view`. Copying the view does not copy argument bytes.

```cpp
#include <vix/Args.hpp>

int main(int argc, char **argv)
{
    const auto arguments = vix::args(argc, argv);
    if (arguments.empty())
    {
        return 0;
    }
    return arguments[0] == "--check" ? 0 : 2;
}
```

The Toolchain's `--` separator controls which tokens it passes to an application. For example, `vix run -- --check` passes `--check` to the program; it does not become a Vix.cpp option. `Arguments` itself does not parse option grammar, validate values, own the original process memory, or provide a replacement for a full application-specific argument parser.
