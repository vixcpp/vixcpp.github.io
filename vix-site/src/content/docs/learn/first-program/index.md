# First program

Install a [published Vix.cpp host distribution](/docs/installation/) and a compatible C++20 compiler. Save this program as `main.cpp`:

```cpp
#include <vix/Print.hpp>

int main()
{
    return vix::print("Hello, world!") ? 0 : 1;
}
```

Run it directly with `vix main.cpp`. The Toolchain builds the source if needed and then runs the resulting program, forwarding its standard input, output, and error streams. These are actual cold and warm runs with the installed development CLI on Linux x86-64; the compile duration varies by machine:

```console
$ vix main.cpp
Compiling main...
Compiling main 0.83s
Hello, world!
$ vix main.cpp
Hello, world!
```

The program returns a nonzero status if `vix::print()` fails. An unchanged second run can reuse the cached artifact without printing build progress.

`vix build main.cpp` produces an executable named `main` in the invocation directory on Unix-like systems. `vix build main.cpp -r` selects Release compilation. Run the resulting `./main` independently of the CLI. An explicit `-o app` chooses another output name; the output destination is protected against unsafe replacement.

Application arguments begin after `--`: `vix main.cpp -- input.txt`. Vix.cpp's own build options belong before that separator. The [Run command](/docs/toolchain/commands/run/) explains runtime working directories, environment overrides, exit statuses, and development diagnostics.
