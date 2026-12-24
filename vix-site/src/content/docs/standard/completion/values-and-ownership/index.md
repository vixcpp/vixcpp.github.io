## Completion values and ownership {#values-and-ownership}

A successful [`Completion<T>`](/docs/reference/standard/types/completion/) owns its `T` inside its active alternative. The type of `T` determines what else is owned. `Completion<int>` owns an integer; `Completion<std::string>` owns the string and its characters; `Completion<std::string_view>` owns only the view, so the character storage must remain alive independently. `Completion<std::unique_ptr<int>>` owns a pointer that exclusively owns an integer.

```text
Completion<std::string_view> ──owns──> view ──borrows──> external characters
Completion<std::unique_ptr<int>> ──owns──> pointer ──owns──> int
```

Destroying the Completion destroys its active alternative. A reference returned by `value()` or `error()` belongs to that alternative and must not outlive it. Copying a `std::string_view` or a raw pointer does not extend the life of the referred object. Moving the Completion while another reference is used also requires care: do not treat a reference into the source as a reference into the destination.

### Borrow before transfer {#values-and-ownership--borrow-before-transfer}

[`value() &`](/docs/reference/standard/types/completion/#value) returns `T&`; its const lvalue overload returns `const T&`. Both require `Success` and an unconsumed payload. `auto value = completion.value()` copies when `T` is copyable; `auto& value = completion.value()` borrows. A mutable reference can modify the stored value. Neither lvalue overload marks it consumed.

### Transfer once {#values-and-ownership--transfer-once}

[`take()`](/docs/reference/standard/types/completion/#take) records consumption, then moves `T` out. This is useful for move-only resources.

**main.cpp**

```cpp
#include <memory>
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

vix::Completion<std::unique_ptr<int>> make_number()
{
    return std::make_unique<int>(42);
}

int main()
{
    auto completion = make_number();

    if (completion.status() != vix::CompletionStatus::Success)
    {
        return 1;
    }

    auto number = completion.take();
    return vix::print(*number) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
42
```

```text
Before take(): Completion → unique_ptr → int
After take():  Completion → Success, payload consumed
               number     → unique_ptr → int
```

The moved-from `T` remains in Completion's storage until the Completion is destroyed. Its exact moved-from contents follow `T`'s rules. The recorded consumption prevents further access through Completion, even if the moved-from object happens to have a usable state.

### Outcome and availability are different dimensions {#values-and-ownership--outcome-and-availability-are-different-dimensions}

**main.cpp**

```cpp
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

int main()
{
    vix::Completion<int> completion = 42;
    const bool before = completion.status() == vix::CompletionStatus::Success;
    const int number = completion.take();
    const bool after = completion.status() == vix::CompletionStatus::Success;
    return vix::print(before, number, after) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
true 42 true
```

`Success` remains the terminal outcome. Consumption is a separate condition, without a public query or a fourth enum value. A second `status()` check cannot authorize a second `take()`; the application must track where it transferred the value. Copying an already consumed Completion copies that condition too.

### Rvalue access {#values-and-ownership--rvalue-access}

`std::move(completion).value()` selects `value() &&`, which marks the payload consumed before returning `T&&`. It does not itself construct a new `T`. By contrast, `std::move(completion.value())` first selects `value() &` and then casts the borrowed `T&` to `T&&`; Completion's consumption flag stays unchanged. If a subsequent move changes `T`, further access may see a moved-from object. Prefer `take()` for an explicit one-time transfer.

The rvalue accessor can return a reference into a temporary Completion. Do not retain that reference after the temporary is destroyed. [`error()`](/docs/reference/standard/types/completion/#error) similarly returns borrowed references in lvalue contexts and `Error&&` in an rvalue context, but has no value-consumption flag. Moving an Error can change its payload; inspect it before transfer or keep a copy when needed.
