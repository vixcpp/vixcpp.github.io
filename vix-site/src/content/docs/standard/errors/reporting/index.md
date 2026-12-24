## Reporting errors {#reporting}

Vix stores error information; it does not impose a formatter, logger or exit policy. Start a report with [`identity().domain()`](/docs/reference/standard/types/erroridentity/#domain), [`identity().code()`](/docs/reference/standard/types/erroridentity/#code) and [`message()`](/docs/reference/standard/types/error/#message). Then include useful contexts and, when appropriate, traverse the cause chain. Each pointer is borrowed from the current owning error.

**main.cpp**

```cpp
#include <vix/Error.hpp>
#include <vix/Print.hpp>

#include <string>
#include <utility>

int main()
{
    constexpr auto read_failed = vix::ErrorIdentity::define<"example.files">(1);
    constexpr auto build_failed = vix::ErrorIdentity::define<"example.build">(1);
    vix::Error failure(build_failed, "build stopped", vix::Error(read_failed, "source unavailable"));
    failure = std::move(failure).with_context({"target", "app"});
    for (const vix::Error *current = &failure; current != nullptr; current = current->cause())
    {
        const std::string line = std::string(current->identity().domain()) + ":" +
                                 std::to_string(current->identity().code()) + " " + std::string(current->message());
        if (!vix::print(line)) return 1;
        for (const auto &entry : current->contexts())
        {
            if (!vix::print("  " + entry.key + "=" + entry.value)) return 1;
        }
    }
    return 0;
}
```

**Terminal**

```console
$ vix main.cpp
example.build:1 build stopped
  target=app
example.files:1 source unavailable
```

The first line identifies the build-layer failure; the final line identifies the file-layer cause. A more complex application can add more layers, but should impose its own limits on the number and length of contexts and causes before constructing or displaying untrusted diagnostics.

The sample uses [`vix::print()`](/docs/reference/standard/functions/print/) for ordinary stdout output. A CLI diagnostic intended for stderr can instead use a suitable C or C++ output facility and then choose a process exit code. Error has no `print()`, `to_string()`, JSON serializer, automatic stack trace or source location accessor.

Messages and context values can contain private paths, account identifiers, request data or secrets. `Error` does not classify or redact them. Do not automatically emit a full cause chain into public logs or remote responses. Select fields for the audience, and avoid recording secrets in contexts in the first place.
