## Completion without a value {#without-values}

Some operations can finish successfully without producing a datum: applying a change, closing a resource, or waiting for an action. [`Completion<void>`](/docs/reference/standard/types/completion-void/) models their three outcomes without inventing a boolean payload. A `Completion<bool>` should be used only when `true` and `false` are meaningful successful values.

**main.cpp**

```cpp
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

vix::Completion<void> process()
{
    return vix::Completion<void>::success();
}

int main()
{
    auto completion = process();
    return vix::print(completion.status() == vix::CompletionStatus::Success) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
true
```

`success()` constructs the terminal success. `cancelled()` constructs terminal cancellation. Constructing from an [`Error`](/docs/reference/standard/types/error/) constructs Failure. All three have `status()`, but only Failure permits `error()`. There is no `value()` or `take()`. There is no default constructor and no assignment; copy and move construction preserve the terminal alternative according to its content. The type owns an Error in Failure and no successful payload in Success.

Do not confuse `Completion<void>` with `void`: the latter has no returned outcome to inspect. Do not confuse it with `bool`: a boolean alone does not carry an Error identity or distinguish cancellation. Conversion from [`Result<void>`](/docs/reference/standard/types/result-void/) preserves Success or Failure, never creates Cancelled. See [Result conversion](/docs/standard/completion/#result-conversion).
