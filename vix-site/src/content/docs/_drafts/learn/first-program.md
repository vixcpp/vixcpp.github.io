# Your first Vix program

A first Vix program is still a C++ program with an entry-point function. This is deliberate: the platform is not a language replacement and does not require an application class or a global runtime object for simple work. Its value becomes visible as soon as code interacts with an operation that can fail, but you should first be able to compile, execute and understand a minimal executable. Keep the source, the execution command and the actual terminal result separate so that a reader can reproduce what happened.

## Hello from C++20

Create a file called `hello.cpp`. The program uses only standard C++ facilities and is intentionally independent of Domain linkage, making it a useful way to isolate compiler and CLI setup problems. Because the output is a fixed string, its text can be checked exactly once the executable has been run under the intended toolchain.

```cpp title="hello.cpp"
#include <iostream>

int main()
{
    std::cout << "Hello from Vix.cpp\n";
}
```

```bash title="Terminal — run the file"
vix run hello.cpp
```

```text title="Expected stdout — pending Vix CLI verification"
Hello from Vix.cpp
```

The line above is the source-derived **expected** standard output, not a claim that the `vix run` invocation was executed in the documentation author's environment. In a successful run the program writes the message and exits normally; a compiler error happens before `main()` runs, while a linker error means a source or library reference could not be resolved into an executable. Both are different from a Vix operation returning an `Error` at runtime. The build and runtime stages become especially important when the source begins using system Domains.

## Introduce an explicit result

The Standard's `Result<T>` reports either a successful value or an `Error`. A caller checks the result before observing its payload, preserving the identity of a failure rather than guessing from its diagnostic string. The following example demonstrates the shape of that interaction without requiring a global context or exception-based error propagation.

```cpp title="result-basics.cpp"
#include <vix/Result.hpp>
#include <iostream>

vix::Result<int> double_nonnegative(int input)
{
    constexpr auto negative_input =
        vix::ErrorIdentity::define<"example.first-program">(1);
    if (input < 0)
        return vix::Error{negative_input, "negative input"};
    return input * 2;
}

int main()
{
    auto result = double_nonnegative(21);
    if (!result)
    {
        std::cerr << result.error().message() << '\n';
        return 1;
    }
    std::cout << result.value() << '\n';
}
```

A Vix Standard header must be available to the compiler for this second example. Whether `vix run result-basics.cpp` can resolve that header depends on the actual installed Vix 3 toolchain and project setup; the documentation must not pretend that a header-only code sample proves a particular binary packaging contract. See [Errors and Results](/docs/standard/errors-and-results) for error identities, ownership and propagation, followed by [Files](/docs/domains/files) for a real operating-system interaction.
