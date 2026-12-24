## Result: Returning results {#returning-results}

Give the function a return type that expresses its contract. For a nonnegative quantity, zero is a valid `int`; using a negative number as an error sentinel would force every caller to remember that convention. `Result<int>` carries a real `int` on success and an `Error` on failure.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

constexpr auto invalid = vix::ErrorIdentity::define<"example.quantity">(1);

vix::Result<int> parse_quantity(int value)
{
    if (value < 0)
    {
        return vix::Error(invalid, "quantity is negative");
    }
    return value;
}

vix::Result<int> double_quantity(int value)
{
    auto parsed = parse_quantity(value);
    if (!parsed)
    {
        return parsed.error();
    }
    return parsed.value() * 2;
}

int main()
{
    auto good = double_quantity(4);
    auto bad = double_quantity(-1);
    if (!good || bad || bad.error().identity() != invalid)
    {
        return 1;
    }
    return vix::print(good.value()) && vix::print(bad.error().message()) ? 0 : 2;
}
```

**Terminal**

```console
$ vix main.cpp
8
quantity is negative
```

The [direct source execution command](/docs/toolchain/commands/run/) runs this complete program.

`parse_quantity()` returns either an integer or an error. `double_quantity()` checks the first result before accessing either alternative. The final program prints `8` for the successful path and the diagnostic for the failed path. The error identity survives the extra call unchanged. This example also introduces [propagation](/docs/standard/results/#error-propagation); start with the first function if this is your first Result program.

### More return types {#returning-results--more-return-types}

A string, a custom structure and a move-only owner can each be the successful `T`. The caller borrows the first two and transfers the last.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

#include <memory>
#include <string>
#include <utility>

struct Record
{
    std::string name;
    int count;
};

vix::Result<std::string> label()
{
    return std::string("ready");
}

vix::Result<Record> record()
{
    return Record{"Ada", 3};
}

vix::Result<std::unique_ptr<int>> resource()
{
    return std::make_unique<int>(9);
}

int main()
{
    auto text = label();
    auto entry = record();
    auto pointer = resource();
    if (!text || !entry || !pointer)
    {
        return 1;
    }
    auto owned = pointer.take();
    return vix::print(text.value()) &&
           vix::print(entry.value().name, entry.value().count) &&
           vix::print(*owned) ? 0 : 2;
}
```

**Terminal**

```console
$ vix main.cpp
ready
Ada 3
9
```

### Choose a payload {#returning-results--choose-a-payload}

`Result<std::string>` owns the string; `Result<MyRecord>` owns a custom value. A resource-owning class with a move constructor can be returned as `Result<MyResource>` when its required construction is supported. A `std::unique_ptr<T>` is an explicit ownership handle and is also move-only. A borrowed `std::string_view` can be returned, but its characters need a separate lifetime guarantee. See [ownership](/docs/standard/results/#ownership).

The success constructors accept exactly `const T&` and `T&&`; the error constructors accept `const Error&` and `Error&&`. An lvalue generally copies, an rvalue can move. `std::move` only changes value category; the selected constructor performs the actual move. `Result` has no factory such as `ok()` or `failure()`. Return an `Error` directly, or use [`Result<void>::success()`](/docs/reference/standard/types/result-void/#success) when no value is produced. Construction can still throw if `T`'s constructor throws; Result does not convert that exception into an Error.
