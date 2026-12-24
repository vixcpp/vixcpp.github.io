## Print to standard output {#print}

[`vix::print(values...)`](/docs/reference/standard/functions/print/) writes supported values separated by one ASCII space and followed by a newline. It returns `bool`. A `true` result means that this call accepted its bytes into the C stdout stream without detecting an error during the call. It does not guarantee a future flush, durable storage or downstream consumption. A `false` result may follow a partial write. On a POSIX broken pipe, the process's `SIGPIPE` disposition may act before a return value is observed.

**main.cpp**

```cpp
#include <vix/Print.hpp>

#include <string>
#include <vector>

int main()
{
    const std::vector<std::string> names{"Ada", "Lin"};
    if (!vix::print("count", names.size()))
    {
        return 1;
    }
    return vix::print(names) ? 0 : 1;
}
```

```console
$ vix main.cpp
count 2
["Ada", "Lin"]
```

Top-level strings are written as text. Strings inside a container are quoted and escaped; nested containers use brackets and commas. Supported values include `bool`, `char`, supported integral and floating types, C strings, `std::string`, `std::string_view` and the finite standard containers `vector`, `array`, `deque`, `list`, `span` and `initializer_list` with their supported template forms. Top-level characters write one character; nested characters are escaped strings. A null C-string pointer prints `<null>`. Non-null C strings must be valid and terminated. User-defined stream insertion does not make a type printable; unsupported types fail compilation.

Container nesting is limited to 16 levels. At the limit, the call can return `false` after writing a prefix. Every call uses a shared stdout mutex and a bounded staging buffer, so Vix print calls in the process are serialized with one another. Writes from `std::cout`, `printf` or other libraries are outside that lock. Input prompts use the same stdout mutex, but arbitrary external writers remain uncoordinated. The staging buffer is an implementation resource, not a guarantee that a whole printed line is atomic to an external pipe reader.

When a complete output record matters, handle `false` and design for partial output; do not retry blindly because the prefix may already be visible. [Input and streams](/docs/standard/input-output/) explain shell redirection. `Print.hpp` is unavailable on Android and WASI in Vix 3.0.2.
