## Result: Ownership and lifetime {#ownership}

A [`Result<T>`](/docs/reference/standard/types/result/) directly owns its active `T` or [`Error`](/docs/reference/standard/types/error/). It destroys that object when the Result is destroyed. This does not mean it owns every resource to which `T` refers.

```text
Result<std::string>      → owns the string and its character storage
Result<std::string_view> → owns the view; character storage belongs elsewhere
Result<int*>             → owns a pointer value; pointee ownership is separate
Result<unique_ptr<int>>  → owns a pointer owner; the owner deletes its pointee
```

For `Result<int>`, an `int` is stored directly. For `Result<std::string>`, the string manages its own character storage. A `Result<std::string_view>` can dangle if the source characters disappear while the Result still exists; Result does not make borrowed memory safe. A null pointer inside a successful Result is still a successful payload. A custom RAII resource type follows its own destructor and move rules.

<span id="ownership--owning-and-consuming-a-result"></span>
<span id="ownership--borrow-or-transfer"></span>

### Transfer a resource {#ownership--transfer-a-resource}

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

#include <memory>

vix::Result<std::unique_ptr<int>> make_number()
{
    return std::make_unique<int>(42);
}

int main()
{
    auto result = make_number();
    if (!result)
    {
        return 1;
    }
    auto number = result.take();
    return vix::print(*number) && vix::print("outcome remains success: ", static_cast<bool>(result)) ? 0 : 2;
}
```

**Terminal**

```console
$ vix main.cpp
42
outcome remains success:  true
```

The [direct source execution command](/docs/toolchain/commands/run/) runs this complete program.

Before `take()`, the Result owns the `unique_ptr`. After `take()`, `number` owns it. The Result still reports success, but the stored value cannot be accessed again through Result. Destroying `number` releases the integer. A reference from `value()` is only borrowed: it becomes invalid when the contained object is destroyed, and its contents may have changed after a move or consumption. Never return a reference to a value inside a local Result.

### Borrowed data needs a separate lifetime {#ownership--borrowed-data-needs-a-separate-lifetime}

```cpp
// Incorrect: the returned view points into a destroyed local string.
vix::Result<std::string_view> dangling()
{
    std::string local = "temporary";
    return std::string_view(local);
}
```

This fragment is deliberately **not executable guidance**. Return `Result<std::string>` when the function must own the characters, or document and enforce the lifetime of an external buffer. See [moving and consuming](/docs/standard/results/#moving-and-consuming) for the difference between the Result's consumption flag and a moved-from payload.

### Copy and move constraints {#ownership--copy-and-move-constraints}

Copy construction is available only when the active payload can be copied; a `Result<std::unique_ptr<int>>` can be moved but not copied. Copy and move assignment are deleted. The [moving and consuming guide](/docs/standard/results/#moving-and-consuming) explains how a copy receives its own consumption state and how a moved-from payload follows its own type's rules.
