# Input and output

The shell gives a process three conventional byte streams: standard input, standard output, and standard error. [`vix::input()`](/docs/reference/standard/functions/input/) reads stdin; [`vix::print()`](/docs/reference/standard/functions/print/) writes stdout. Neither function implements shell redirection. The shell connects files and pipelines before the program starts, so the same code works with a terminal, a file, or another program. Standard does not currently offer an stderr printing counterpart; use an appropriate C++ or operating system interface when stderr is needed.

## Printing values

`print(values...)` writes supported values separated by one ASCII space and then a newline. It returns `bool`: `false` means a write failure was detected during that call. Check it when output failure matters. `true` does not promise that a buffered stream was later flushed, that data reached durable storage, or that a pipeline reader consumed it. A failed call may already have written a prefix. On a closed pipe, operating system signal handling may terminate the process before a `false` result is observed.

**main.cpp**

```cpp
#include <vix/Print.hpp>

#include <string>
#include <vector>

int main()
{
    const std::vector<std::string> names{"Ada", "Lin"};
    if (!vix::print("count", 2, true) || !vix::print(names))
    {
        return 1;
    }
    return 0;
}
```

```console
$ vix main.cpp
count 2 true
["Ada", "Lin"]
```

The same program can write into a file or a pipeline. The shell interprets `>` and `|`; `print()` writes to the stdout stream it receives.

```console
$ vix main.cpp > output.txt
$ cat output.txt
count 2 true
["Ada", "Lin"]
$ vix main.cpp | cat
count 2 true
["Ada", "Lin"]
```

The formatter accepts `bool`, `char`, supported integral and floating types, C strings, `std::string`, `std::string_view`, and the finite standard containers `vector`, `array`, `deque`, `list`, `span`, and `initializer_list` with the declared element and allocator forms. A top-level `char` writes one character; nested character elements are escaped strings. Nested strings are quoted and escaped; top-level strings are written as text. Null C string pointers print as `<null>`. User-defined types do not gain formatting through stream insertion; unsupported types fail compilation. Container nesting is bounded to 16 levels. Each `print` call uses a shared mutex and a bounded staging buffer, so calls using this interface are serialized; unrelated writers to stdout are outside that coordination. `Print.hpp` is unavailable on Android and WASI in the audited implementation.

## Reading a line

`input()` returns a [`Result<std::string>`](/docs/reference/standard/types/result/). A successful empty string means the user entered a blank line. An empty stream before any byte produces [`input_error::end_of_input`](/docs/reference/standard/errors/end_of_input/). A final line without a newline is still returned. The newline is removed; a preceding `\r` is also removed when a newline was present. Other leading and trailing whitespace remains.

**main.cpp**

```cpp
#include <vix/Input.hpp>
#include <vix/Print.hpp>

#include <string>

int main()
{
    auto line = vix::input();
    if (!line)
    {
        return 1;
    }
    return vix::print(std::string("[") + line.value() + "]") ? 0 : 1;
}
```

```console
$ printf '  hello  \n' | vix main.cpp
[  hello  ]
```

The line limit is 1 MiB. A longer line is drained and reports [`resource_limit`](/docs/reference/standard/errors/resource_limit/), so a following read starts after that line. A prompt overload, `input("value: ")`, writes and flushes the prompt to stdout before reading; failure of that write returns [`prompt_failure`](/docs/reference/standard/errors/prompt_failure/). When output is redirected, the prompt goes into the redirected output too.

## Prompting at a terminal

The prompt overload writes and flushes stdout before it reads. In this terminal session, `42` is the user's input echoed by the terminal; `84` is the program's output. With redirected input, the terminal echo is absent.

**main.cpp**

```cpp
#include <vix/Input.hpp>
#include <vix/Print.hpp>

int main()
{
    auto value = vix::input<int>("Number: ");
    if (!value)
    {
        return 1;
    }
    return vix::print(value.value() * 2) ? 0 : 1;
}
```

```console
$ vix main.cpp
Number: 42
84
```

## Reading a typed token

`input<T>()` skips ASCII whitespace, reads one token, and parses the entire token. Supported `T` are `std::string`; signed and unsigned `short`, `int`, `long`, and `long long`; and `float` or `double` where the C++ library supports floating `std::from_chars`. A plus sign on an integer is invalid; a minus sign requires a signed type. Conversion does not silently accept a valid prefix followed by junk. A floating token has a 256-byte limit; a string token has the 1 MiB limit. Repeated token reads continue after the previous token: the next call skips the delimiter left on stdin.

**main.cpp**

```cpp
#include <vix/Input.hpp>
#include <vix/Print.hpp>

int main()
{
    auto number = vix::input<int>();
    if (!number)
    {
        return vix::print(number.error().identity().code()) ? 0 : 1;
    }
    return vix::print(number.value()) ? 0 : 1;
}
```

```console
$ printf '12\n' | vix main.cpp
12
$ printf 'oops\n' | vix main.cpp
2
$ printf '' | vix main.cpp
1
```

The numeric output in the error branches is the identity code in the `vix.input` domain: `2` is [`invalid_syntax`](/docs/reference/standard/errors/invalid_syntax/), and `1` is [end of input](/docs/reference/standard/errors/end_of_input/). Compare the full identity rather than the numeric code alone in ordinary programs. Values outside the target type produce [`numeric_range`](/docs/reference/standard/errors/numeric_range/); underlying read failures produce [`read_failure`](/docs/reference/standard/errors/read_failure/). A `Result` failure is separate from the process exit status: this example deliberately prints the code and exits successfully.

## In a native project

Place the line-reading `main.cpp` above at `src/main.cpp` in a native project. This is the complete manifest:

```toml
format = 1

[project]
name = "standard-io"
cxx-standard = "c++20"

[[targets]]
name = "app"
kind = "executable"
sources = ["src/main.cpp"]
```

The same stdin and stdout behavior applies when [`vix run`](/docs/toolchain/commands/run/) constructs and starts the project target. This cached run used the manifest and source above:

```console
$ printf 'from project\n' | vix run --quiet
[from project]
```

The first run may also need to compile. `--quiet` reduces Vix messages, not application output. A program that reaches end of input still receives a failed `Result` in either execution form.

`input()` and `input<T>()` lock their own reads; prompts coordinate with `print()`'s stdout mutex. They do not make arbitrary I/O from other libraries atomic. `Input.hpp` is unavailable on Android and WASI in the audited implementation. See [`vix run`](/docs/toolchain/commands/run/#standard-streams-and-shell-redirection) for Toolchain stream handling.

## Source code

- [Print.hpp: supported values, formatting, and stdout writes](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Print.hpp)
- [Input.hpp: line and token reads, conversion, and input errors](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Input.hpp)

## Related documentation

- [`print()` API](/docs/reference/standard/functions/print/)
- [`input()` API](/docs/reference/standard/functions/input/)
- [Input error identities](/docs/reference/standard/errors/)
- [Results and errors](/docs/standard/results-errors/)
- [`vix run` streams](/docs/toolchain/commands/run/#standard-streams-and-shell-redirection)
- [Engineering analysis of Print](/engineering/research/print/) and [Input](/engineering/research/input/)
