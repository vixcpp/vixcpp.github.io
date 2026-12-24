## Propagation and enrichment {#propagation-and-enrichment}

Suppose a parser reports `example.parse:1` and a configuration loader calls it. There are four distinct decisions:

| Decision | Visible identity | Lower-level information |
| --- | --- | --- |
| Propagate unchanged | Parser identity | Original error remains the returned failure. |
| Enrich | Parser identity | Add `field=limit`; no new error kind. |
| Translate with cause | Configuration identity | Retain parser error as the direct cause. |
| Recover locally | No failure returned | Use a documented default or another valid path. |

The next program chooses translation. It first demonstrates a valid integer, then an invalid one. [`Result<int>`](/docs/reference/standard/types/result/) contains either the parsed value or an `Error`. The loader tests the failure alternative before calling [`error()`](/docs/reference/standard/types/result/#error).

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

#include <charconv>
#include <string>
#include <string_view>
#include <system_error>

constexpr auto invalid_number = vix::ErrorIdentity::define<"example.parse">(1);
constexpr auto invalid_config = vix::ErrorIdentity::define<"example.config">(1);

vix::Result<int> parse_limit(std::string_view text)
{
    int value = 0;
    const auto parsed = std::from_chars(text.data(), text.data() + text.size(), value);
    if (parsed.ec != std::errc{} || parsed.ptr != text.data() + text.size())
    {
        return vix::Error(invalid_number, "not an integer");
    }
    return value;
}

vix::Result<int> load_limit(std::string_view text)
{
    auto parsed = parse_limit(text);
    if (!parsed)
    {
        return vix::Error(invalid_config, "invalid configuration", parsed.error().with_context({"field", "limit"}));
    }
    return parsed.take();
}

int main()
{
    auto good = load_limit("12");
    auto bad = load_limit("many");
    if (!good || bad || !bad.error().has_cause()) return 2;
    if (!vix::print(std::string("limit=") + std::to_string(good.value()))) return 1;
    if (!vix::print(std::string(bad.error().message()))) return 1;
    return vix::print(std::string(bad.error().cause()->message())) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
limit=12
invalid configuration
not an integer
```

The outer identity is `example.config:1`, while the cause keeps `example.parse:1` and the `field=limit` context. The program prints their messages, not a fabricated Toolchain diagnostic. If the loader's public contract already exposed parser errors, it could instead `return parsed.error();`; that copies the error without changing identity. For larger errors, a valid move path may avoid copying some owned strings, but it does not change semantics. A recovery path would return a successful value and should be used only when the application has a correct fallback.

```text
parse_limit("many") → Error(example.parse:1)
                     → add field=limit
load_limit("many")  → Error(example.config:1, cause=parser error)
```

`identity()` never searches the chain. A caller needing the parser identity must explicitly follow [`cause()`](/docs/reference/standard/types/error/#cause) while retaining the owning error. See [reporting](/docs/standard/errors/#reporting) for such a traversal.
