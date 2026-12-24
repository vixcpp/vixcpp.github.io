## Converting Result to Completion {#result-conversion}

[`Result<T>`](/docs/reference/standard/types/result/) describes success or failure. [`Completion<T>`](/docs/reference/standard/types/completion/) can be built from either alternative: success becomes Success, failure becomes Failure. Conversion never produces Cancelled.

```text
Result<T>::Success ───→ Completion<T>::Success
Result<T>::Failure ───→ Completion<T>::Failure
                       Cancelled is not produced
```

**main.cpp**

```cpp
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

vix::Result<int> calculate()
{
    return 42;
}

int main()
{
    auto result = calculate();
    vix::Completion<int> completion = result;

    if (completion.status() != vix::CompletionStatus::Success)
    {
        return 1;
    }

    return vix::print(result.value(), completion.value()) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
42 42
```

An lvalue Result is copied: the new Completion owns its own `T` or `Error`. This path requires the active alternative to be copyable. An rvalue Result transfers success through `result.take()` and failure through `std::move(result).error()`. It supports move-only `T` when construction of the destination is possible. A successful Result whose value was already consumed violates the Result access contract during conversion. A failed Result preserves the Error identity, message, contexts, and cause according to Error's copy or move semantics.

`Result<void>` converts to [`Completion<void>`](/docs/reference/standard/types/completion-void/) by preserving success or copying/moving failure. There is no automatic reverse conversion: what should happen to Cancelled would be a policy decision. The caller may handle it separately, map it to an application Error, or choose a different API shape. Completion imposes none of these choices.
