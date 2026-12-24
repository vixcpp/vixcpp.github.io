## Propagating Completion outcomes {#propagation}

An upper layer should choose what each terminal outcome means for its own work. It can return the successful value, preserve an Error, or propagate cancellation. No automatic `map()`, `and_then()`, `or_else()`, `when_all()`, retry, or rollback is provided by Completion.

```text
Load data
├── Failure   → preserve or enrich the Error
├── Cancelled → stop under the upper operation's contract
└── Success   → process the loaded data
                ├── Failure   → handle or propagate
                ├── Cancelled → account for effects of loading
                └── Success   → publish final value
```

The following example makes each branch visible. It uses a small application-defined calculation; it is not a Domain operation.

**main.cpp**

```cpp
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

constexpr auto missing_data = vix::ErrorIdentity::define<"example.pipeline">(1);

vix::Completion<int> load(int mode)
{
    if (mode == 1)
    {
        return vix::Error(missing_data, "data unavailable");
    }
    if (mode == 2)
    {
        return vix::Completion<int>::cancelled();
    }
    return 10;
}

vix::Completion<int> process(int value, int mode)
{
    if (mode == 3)
    {
        return vix::Error(missing_data, "processing failed");
    }
    if (mode == 4)
    {
        return vix::Completion<int>::cancelled();
    }
    return value * 2;
}

vix::Completion<int> execute(int mode)
{
    auto loaded = load(mode);
    if (loaded.status() == vix::CompletionStatus::Failure)
    {
        return loaded.error();
    }
    if (loaded.status() == vix::CompletionStatus::Cancelled)
    {
        return vix::Completion<int>::cancelled();
    }

    auto processed = process(loaded.take(), mode);
    if (processed.status() == vix::CompletionStatus::Failure)
    {
        return processed.error();
    }
    if (processed.status() == vix::CompletionStatus::Cancelled)
    {
        return vix::Completion<int>::cancelled();
    }
    return processed.take();
}

int main()
{
    for (int mode = 0; mode < 5; ++mode)
    {
        auto completion = execute(mode);
        switch (completion.status())
        {
        case vix::CompletionStatus::Success:
            if (!vix::print("Success", completion.take()))
            {
                return 1;
            }
            break;
        case vix::CompletionStatus::Failure:
            if (!vix::print("Failure", completion.error().message()))
            {
                return 1;
            }
            break;
        case vix::CompletionStatus::Cancelled:
            if (!vix::print("Cancelled"))
            {
                return 1;
            }
            break;
        }
    }
    return 0;
}
```

**Terminal**

```console
$ vix main.cpp
Success 20
Failure data unavailable
Cancelled
Failure processing failed
Cancelled
```

`load()` and `process()` return terminal outcomes. In the last two cases loading has already succeeded; a real loader may have left observable effects. Returning Cancelled from `execute()` does not undo them. If a new high-level Error is needed, construct it with the lower Error as a [cause](/docs/standard/errors/#context-and-causes). Do not relabel a Failure as Cancelled merely to avoid handling it. A deliberate `Completion<Result<U>>` can carry item-level reports in a successful batch, but the outer Success says only that the batch operation reached its own objective.
