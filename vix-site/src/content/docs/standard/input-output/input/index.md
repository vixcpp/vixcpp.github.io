## Read standard input {#input}

[`vix::input()`](/docs/reference/standard/functions/input/) returns a [`Result<std::string>`](/docs/standard/results/) containing one line without its newline. A blank line succeeds with an empty string. End of stream before any byte yields [`end_of_input`](/docs/reference/standard/errors/end_of_input/); a final non-newline-terminated line still succeeds. Apart from removing a preceding carriage return when a newline was present, other leading and trailing whitespace is preserved.

`input<T>()` skips ASCII whitespace and consumes one token. Supported `T` are `std::string`; signed and unsigned `short`, `int`, `long` and `long long`; and `float` or `double` when the C++ library provides floating `std::from_chars`. Numeric parsing requires the entire token. A leading plus sign is invalid for integer input, and a minus sign requires a signed type. The invalid token is consumed before the error is returned, so a later call can read the next token.

### Recover from invalid input {#input--recover-from-invalid-input}

**main.cpp**

```cpp
#include <vix/Input.hpp>
#include <vix/Print.hpp>

int main()
{
    for (;;)
    {
        auto number = vix::input<int>();
        if (number)
        {
            return vix::print("Accepted", number.value()) ? 0 : 1;
        }

        const auto identity = number.error().identity();
        if (identity == vix::input_error::invalid_syntax ||
            identity == vix::input_error::numeric_range)
        {
            if (!vix::print("Enter an integer"))
            {
                return 1;
            }
            continue;
        }
        if (identity == vix::input_error::end_of_input)
        {
            return 2;
        }
        return 3;
    }
}
```

```console
$ printf 'oops\n42\n' | vix main.cpp
Enter an integer
Accepted 42
$ printf '42\n' | vix main.cpp
Accepted 42
$ printf '' | vix main.cpp
program exited with status 2
```

Provide `oops` followed by `42` on separate lines to see the program request a new integer and then accept 42. A retry is meaningful because the invalid token was consumed. In an interactive program, `input<int>("Number: ")` writes and flushes the prompt to stdout before reading. Redirected stdout also receives the prompt. Prompt failure yields [`prompt_failure`](/docs/reference/standard/errors/prompt_failure/); underlying stream failure yields [`read_failure`](/docs/reference/standard/errors/read_failure/).

### Limits and repeated reads {#input--limits-and-repeated-reads}

A line or string token is limited to 1 MiB; a floating token to 256 bytes. On overflow, the rest of that line or token is drained and [`resource_limit`](/docs/reference/standard/errors/resource_limit/) is returned. A subsequent call starts after it. Numeric range errors use [`numeric_range`](/docs/reference/standard/errors/numeric_range/); malformed numeric tokens use [`invalid_syntax`](/docs/reference/standard/errors/invalid_syntax/). Compare the full identity, including its `vix.input` domain.

Input calls synchronize their own reads; prompts coordinate with Vix print's stdout lock. Other I/O libraries are not covered by these locks. Constructing owned strings can allocate; Vix-controlled allocation exhaustion terminates instead of returning an input error. `Input.hpp` rejects Android and WASI at compile time. See the [API reference](/docs/reference/standard/functions/input/) for overloads and the [error identity index](/docs/reference/standard/errors/) for all six failures.
