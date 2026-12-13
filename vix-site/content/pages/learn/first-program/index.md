# First program

Install a compatible C++20 compiler and a Vix distribution appropriate for your system. See [Installation](/docs/installation/) for the current distribution status. Save this program as `main.cpp`:

```cpp
#include <vix/Print.hpp>

int main()
{
    vix::print("Hello, world!");
}
```

Run it directly:

```sh
vix main.cpp
```

The Toolchain compiles the source when necessary and then executes it. A warm run can reuse the cached artifact. To produce a developer-accessible executable, use `vix build main.cpp`; the output is `./main` on Unix-like systems and the platform's executable form on Windows. Use `vix build main.cpp -r` for a Release build. The executable can then run without the Vix CLI, subject to its legitimate runtime libraries.

Application arguments begin after `--`, as in `vix main.cpp -- input.txt`. The Toolchain preserves standard input, output, and error streams for the program.
