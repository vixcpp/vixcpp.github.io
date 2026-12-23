# First program

Install [Vix 3.0.2](/docs/installation/) for [Linux](/docs/installation/linux/), [macOS](/docs/installation/macos/) or [Windows](/docs/installation/windows/), along with the C++ compiler required on your host.

## Write main.cpp

Save this complete program as `main.cpp`:

```cpp
#include <vix/Print.hpp>

int main()
{
    vix::print("Hello, world!");
}
```

[`vix::print`](/docs/reference/standard/functions/print/) writes the greeting to standard output.

## Run it

From the directory containing `main.cpp`:

```console
$ vix main.cpp
```

The program prints:

```text
Hello, world!
```

Vix may display build progress before the program's output. The [run command](/docs/toolchain/commands/run/) explains the single-file form.

## Change the message

Replace `"Hello, world!"` with `"Hello, Vix!"` in `main.cpp`, then run `vix main.cpp` again. The program now prints `Hello, Vix!`.

## Build without running

[`vix build`](/docs/toolchain/commands/build/) compiles the source without starting the program:

```console
$ vix build main.cpp
```

On Linux and macOS, run the resulting executable with `./main`. On Windows, use `.\main.exe` in PowerShell. These commands run the compiled program independently of Vix.

To select Release settings, use:

```console
$ vix build main.cpp -r
```

To pass application arguments when running through Vix, put them after `--`:

```console
$ vix main.cpp -- input.txt
```

This greeting ignores the argument. See [arguments](/docs/standard/arguments/) when your program needs to read it, then continue with a [native project](/learn/first-project/).
