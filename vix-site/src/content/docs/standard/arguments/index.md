# Program arguments

C++ supplies `argc` and `argv` to `main`. [`vix::args(argc, argv)`](/docs/reference/standard/functions/args/) wraps them in a borrowed [`Arguments`](/docs/reference/standard/types/arguments/) view. `program()` views `argv[0]` when present. `size()` counts only user arguments, so the ordinary `argc == 1` case has size zero. `operator[](0)` selects the first user argument. [`Arguments::iterator`](/docs/reference/standard/types/arguments-iterator/) visits those same user arguments as `std::string_view` values.

**main.cpp**

```cpp
#include <vix/Args.hpp>
#include <vix/Print.hpp>

#include <string>

int main(int argc, char **argv)
{
    const auto arguments = vix::args(argc, argv);
    if (!vix::print("arguments", arguments.size()))
    {
        return 1;
    }
    for (const auto argument : arguments)
    {
        if (!vix::print(std::string("[") + std::string(argument) + "]"))
        {
            return 1;
        }
    }
    return 0;
}
```

```console
$ vix main.cpp -- alpha "two words" ""
arguments 3
[alpha]
[two words]
[]
```

Run `vix main.cpp -- alpha "two words"` to pass two user arguments through direct source execution. For a native project, [`vix run`](/docs/toolchain/commands/run/#program-arguments) also uses `--` to separate Toolchain options from program arguments. The shell groups quoted text into one argument; quote characters are not part of the resulting string. An explicitly empty quoted argument is still an argument.

## A borrowed view

`Arguments` stores the original metadata and pointers. It does not scan or copy the argument strings. A copied `Arguments` is another view of the same storage, and returned string views borrow that storage too. Keep `argv` and its null-terminated strings valid for the lifetime of all these views. Synchronize external mutation of the same storage with readers.

A negative `argc`, null `argv` with positive `argc`, null accessed entry, out-of-range index or invalid iterator dereference violates the contract and terminates in Debug and Release. `program()` returns an empty view if `argc == 0`, and the iterator range is empty. Check `size()` before indexing. The Standard does not currently supply a general options or subcommand parser; the [validation guide](/docs/standard/arguments/#validation) shows application-level parsing without claiming a new Vix API.
