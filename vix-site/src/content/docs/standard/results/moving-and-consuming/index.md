## Result: Moving and consuming values {#moving-and-consuming}

Borrowing and transferring are different operations. On an lvalue, [`value()`](/docs/reference/standard/types/result/#value) gives `T&` and leaves the Result's consumption flag unchanged. On a const lvalue it gives `const T&`. On an rvalue, `value()` gives `T&&` **and marks the value consumed**. [`take()`](/docs/reference/standard/types/result/#take) marks it consumed before move construction and returns a `T`.

```text
Success, available ── value() & ──→ Success, available
Success, available ── take()    ──→ Success, consumed + transferred T
Success, available ── value() && ──→ Success, consumed + T&& access
Failure            ── error()   ──→ Failure, Error observed
```

The consumed condition is *inside* success, not a third operational outcome. `operator bool()` remains true. Calling `value()` or `take()` after consumption terminates.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

#include <memory>
#include <utility>

int main()
{
    vix::Result<std::unique_ptr<int>> borrowed(std::make_unique<int>(7));
    auto first = std::move(borrowed.value());
    vix::Result<std::unique_ptr<int>> consumed(std::make_unique<int>(9));
    auto second = consumed.take();
    if (!first || !second)
    {
        return 1;
    }
    return vix::print("borrowed reference moved: ", *first) &&
           vix::print("take: ", *second) &&
           vix::print("outcomes: ", static_cast<bool>(borrowed), " ", static_cast<bool>(consumed)) ? 0 : 2;
}
```

**Terminal**

```console
$ vix main.cpp
borrowed reference moved:  7
take:  9
outcomes:  true   true
```

The [direct source execution command](/docs/toolchain/commands/run/) runs this complete program.

The first `std::move(borrowed.value())` converts a borrowed lvalue reference to an rvalue expression, allowing `unique_ptr`'s move constructor to transfer ownership. It does **not** set Result's consumption flag. `borrowed.value()` remains contractually callable, but the contained pointer has been moved from; do not assume a generic moved-from `T` is empty. The second `take()` performs an explicit one-shot transfer and records consumption. Neither result becomes a failure.

| Expression | Effect on Result |
| --- | --- |
| `result.value()` on lvalue | Borrow; no consumption. |
| `result.take()` | Mark consumed, then move `T` out. |
| `std::move(result).value()` | Rvalue access marks consumed; caller must complete any intended move while the reference is valid. |
| `std::move(result.value())` | Forms an rvalue from a borrowed reference; Result does not record consumption. |

Copy construction duplicates the active alternative and consumption flag when `T` is copyable. A copied unconsumed value is independently consumable; a copied consumed result remains consumed. Move construction also carries the flag, but the moved-from payload follows `T`'s own move semantics. If `T`'s move constructor throws during `take()`, the flag has already changed and the transfer cannot be retried. `std::move` itself does not perform a move. See [exceptions](/docs/standard/results/#exceptions-and-types).
