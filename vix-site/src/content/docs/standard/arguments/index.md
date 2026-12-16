# Program arguments

A program receives `argc` and `argv` from its C++ entry point. [`vix::args(argc, argv)`](/docs/reference/standard/functions/args/) wraps them in an [`Arguments`](/docs/reference/standard/types/arguments/) view so ordinary code can count, index, and iterate the user arguments as `std::string_view`. It does not copy their bytes or parse option syntax.

**main.cpp**

```cpp
#include <vix/Args.hpp>
#include <vix/Print.hpp>

#include <string>

int main(int argc, char** argv)
{
    const auto arguments = vix::args(argc, argv);
    if (!vix::print(arguments.size()))
    {
        return 1;
    }
    for (auto argument : arguments)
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
$ vix main.cpp -- alpha 'two words' '' --release
4
[alpha]
[two words]
[]
[--release]
```

The shell turns quotes into argument boundaries; quote characters are not part of `argv`. The `--` marks the end of Vix CLI options. Here `--release` is a program argument because it follows the separator. The program receives the tokens in order. [`vix run`](/docs/toolchain/commands/run/#program-arguments) uses the same boundary for project executables. Direct source execution may compile first; this transcript is from a cached invocation.

`program()` views `argv[0]`; `size()` counts only subsequent entries. Thus an ordinary `main` with `argc == 1` has `size() == 0` and `empty() == true`. `operator[](0)` selects the first user argument, and `begin()`/`end()` iterate only user arguments. `Arguments::iterator` is a forward iterator yielding string views. There is no built-in interpretation of flags, `name=value`, or subcommands.

## Ownership and invalid use

`Arguments` stores the original `argc` and `argv` pointers. It does not own the argument array or strings. Keep that storage alive and unchanged while using the view or any returned `std::string_view`. Copying an `Arguments` copies the view, not the strings. If another thread mutates `argv`, synchronize that mutation with readers.

A negative `argc`, a null `argv` with positive `argc`, indexing past `size()`, or accessing a null entry violates the contract and terminates in debug and release builds. `program()` returns an empty view when `argc == 0`; the iterator range is then empty. Do not use out-of-range indexing as an argument-validation technique: check `size()` first.

## Source code

- [Args.hpp: borrowed argument view and iterator](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Args.hpp)

## Related documentation

- [`Arguments` API](/docs/reference/standard/types/arguments/)
- [`args()` API](/docs/reference/standard/functions/args/)
- [`vix run` argument forwarding](/docs/toolchain/commands/run/#program-arguments)
- [Input and output](/docs/standard/input-output/)
- [Engineering analysis of the borrowed Args view](/engineering/research/args/)
