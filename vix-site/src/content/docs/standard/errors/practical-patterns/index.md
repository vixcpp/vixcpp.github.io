## Practical patterns {#practical-patterns}

The same Error model works in a compiler, build tool, command-line application or native library. The [configuration example](/docs/standard/errors/#propagation-and-enrichment) introduces two layers: parsing identifies a bad integer, and loading identifies an unusable configuration while retaining the parser failure. Extend that pattern only when a new layer has a distinct public contract.

```text
Build project                   → example.build:1
└── Load project configuration  → example.config:1
    └── Parse configuration     → example.parse:1
        └── Read source         → example.files:1
```

At each boundary, decide whether the current identity is meaningful to the next caller. If yes, propagate it or add a context such as `target=app`. If no, construct a new `Error` with a domain owned by the next layer and keep the old error as its cause. A compiler front end might retain a source path and line as context; a system tool might retain an operation name. These are descriptive strings, not automatically typed or validated records.

Handle an expected failure locally only when the fallback is valid. For example, an optional configuration file can be absent if the application explicitly defines defaults; a malformed required file cannot be silently treated the same way. Before reporting, choose which contexts are safe for the audience and apply limits to untrusted text.

For the executable construction and traversal, see [propagation](/docs/standard/errors/#propagation-and-enrichment) and [reporting](/docs/standard/errors/#reporting). For the source of real filesystem identities, use the [Files error reference](/docs/reference/files/errors/); example domains in this chapter are application-defined and do not claim to be Files API identities.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

#include <charconv>
#include <string>
#include <string_view>
#include <system_error>
#include <utility>

constexpr auto invalid_count = vix::ErrorIdentity::define<"example.parse">(1);
constexpr auto load_failed = vix::ErrorIdentity::define<"example.config">(1);
constexpr auto build_failed = vix::ErrorIdentity::define<"example.build">(1);

vix::Result<int> parse_count(std::string_view text)
{
    int count = 0;
    const auto parsed = std::from_chars(text.data(), text.data() + text.size(), count);
    if (parsed.ec != std::errc{} || parsed.ptr != text.data() + text.size() || count <= 0)
    {
        return vix::Error(invalid_count, "worker count must be positive");
    }
    return count;
}

vix::Result<int> load_config(std::string_view contents)
{
    auto parsed = parse_count(contents);
    if (!parsed)
    {
        return vix::Error(load_failed, "configuration rejected", parsed.error().with_context({"field", "workers"}));
    }
    return parsed.take();
}

vix::Result<std::string> build_project(std::string_view contents)
{
    auto count = load_config(contents);
    if (!count)
    {
        return vix::Error(build_failed, "build stopped", count.error().with_context({"path", "project.vix"}));
    }
    return std::string("workers=") + std::to_string(count.value());
}

int main()
{
    auto success = build_project("4");
    auto failure = build_project("many");
    if (!success || failure) return 2;
    if (!vix::print(success.value())) return 1;
    for (const vix::Error *current = &failure.error(); current != nullptr; current = current->cause())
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
workers=4
example.build:1 build stopped
example.config:1 configuration rejected
  path=project.vix
example.parse:1 worker count must be positive
  field=workers
```

The program uses supplied configuration text, not a filesystem operation; `project.vix` is diagnostic context for the example. The parser, loader and builder each make an explicit decision. The success path returns a value. On failure, each layer retains its own identity and the previous error as a cause. The final traversal prints the chain while the failed `Result` still owns it.
