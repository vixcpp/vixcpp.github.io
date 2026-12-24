## Validate a command-line interface {#validation}

The [`Arguments`](/docs/reference/standard/types/arguments/) view gives access to user-supplied strings; your application decides what they mean. Validate the count before indexing, then validate each option and operand. This is ordinary application code, not a Vix option-parser interface.

**main.cpp**

```cpp
#include <vix/Args.hpp>
#include <vix/Print.hpp>

#include <string_view>

int main(int argc, char **argv)
{
    const auto arguments = vix::args(argc, argv);
    bool verbose = false;
    std::size_t files = 0;

    for (const std::string_view argument : arguments)
    {
        if (argument == "--verbose")
        {
            verbose = true;
        }
        else if (!argument.empty() && argument.front() == '-')
        {
            return vix::print("Unknown option:", argument) ? 2 : 1;
        }
        else
        {
            ++files;
        }
    }

    if (files == 0)
    {
        return vix::print("Usage: app [--verbose] FILE...") ? 2 : 1;
    }
    return vix::print("Files:", files, "Verbose:", verbose) ? 0 : 1;
}
```

```console
$ vix main.cpp -- --verbose first.txt second.txt
Files: 2 Verbose: true
$ vix main.cpp -- --unknown
Unknown option: --unknown
program exited with status 2
$ vix main.cpp
Usage: app [--verbose] FILE...
program exited with status 2
```

Run `vix main.cpp -- --verbose first.txt second.txt` for a two-file request. The example counts names; it does not open files. [Files](/docs/domains/files/) supplies file operations. For an interactive fallback when no operand is present, [Input](/docs/standard/input-output/#input) can read stdin, but an unattended CLI may instead prefer a usage error.

The source uses borrowed `std::string_view` values only while `argv` is alive. If an application queues parsing or work beyond that lifetime, copy the needed strings into owned storage. The [`vix run` argument boundary](/docs/toolchain/commands/run/#program-arguments) determines which tokens reach the project executable.
