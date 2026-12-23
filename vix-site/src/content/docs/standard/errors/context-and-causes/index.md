# Context and causes

A low-level failure can often be returned unchanged. Add [`Error::Context`](/docs/reference/standard/types/error-context/) when a key/value fact helps diagnose it, such as a field name. Use a new [`Error`](/docs/reference/standard/types/error/) with a cause when an upper layer needs its *own* identity while preserving the lower-level reason.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

#include <charconv>
#include <string_view>
#include <system_error>

constexpr auto invalid_number =
    vix::ErrorIdentity::define<"example.parse">(1);
constexpr auto invalid_configuration =
    vix::ErrorIdentity::define<"example.config">(1);

vix::Result<int> parse_limit(std::string_view text)
{
    int value = 0;
    const auto parsed = std::from_chars(text.data(), text.data() + text.size(), value);
    if (parsed.ec != std::errc{} || parsed.ptr != text.data() + text.size())
    {
        return vix::Error(invalid_number, "limit is not an integer");
    }
    return value;
}

vix::Result<int> load_limit(std::string_view field)
{
    auto parsed = parse_limit(field);
    if (!parsed)
    {
        return vix::Error(invalid_configuration, "invalid configuration",
                          parsed.error().with_context({"field", "limit"}));
    }
    return parsed.take();
}

int main()
{
    auto accepted = load_limit("12");
    if (!accepted || !vix::print(accepted.value()))
    {
        return 1;
    }
    auto rejected = load_limit("many");
    if (rejected)
    {
        return 2;
    }
    const vix::Error &error = rejected.error();
    if (error.identity() != invalid_configuration || !error.has_cause())
    {
        return 3;
    }
    return vix::print(error.message(), error.cause()->message()) ? 0 : 1;
}
```

```console
$ vix main.cpp
12
invalid configuration limit is not an integer
```

The parser identifies syntax failure; the configuration layer gives the application a configuration identity and keeps the parser failure as its cause. The final layer can present both explanations. No source file is required: the input text stands for a field already read by an application. A real file operation belongs to [Files](/docs/domains/files/), which has its own error contract.

[`with_context() const &`](/docs/reference/standard/types/error/#with-context) makes an enriched copy; `with_context() &&` enriches an rvalue. The original lvalue remains unchanged. Context and message strings are owned, but the views returned by `message()` and `contexts()` are borrowed. A cause pointer is valid only while the containing error remains alive. Copies share an immutable cause; adding context can allocate and may copy strings. Do not retain a view across destruction or mutation of its owner.

Use direct propagation when the lower-layer identity already says everything the caller needs. See [result propagation](/docs/standard/results/error-propagation/) and the exact [Error constructors](/docs/reference/standard/types/error/#construction).
