# Getting started

A source file can create a resource, submit one callable, take its terminal outcome, and shut the resource down. This uses no global executor or project manifest.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/concurrency.hpp>

int main()
{
    auto created = vix::concurrency::ExecutionResource::create();
    if (!created)
    {
        return 1;
    }
    auto resource = created.take();
    auto submitted = resource.submit([]
    {
        return 42;
    });
    if (!submitted)
    {
        return 2;
    }
    auto handle = submitted.take();
    auto taken = handle.take_completion();
    if (!taken)
    {
        return 3;
    }
    auto completion = taken.take();
    if (completion.status() != vix::CompletionStatus::Success)
    {
        return 4;
    }
    if (!resource.shutdown())
    {
        return 5;
    }
    return vix::print(completion.take()) ? 0 : 6;
}
```

```console
$ vix main.cpp
42
```

The transcript is from a cached run. An initial direct-source invocation may show compilation progress. `create()` returns a [`Result<ExecutionResource>`](/docs/reference/standard/types/result/) because worker creation can fail. `submit()` returns a separate result: acceptance is not successful execution. `take_completion()` waits for terminal publication, then transfers the single stored [`Completion<int>`](/docs/reference/standard/types/completion/) to the caller. Its status must be inspected before taking the value.

The default resource has one work worker and no extra pending allowance. A second concurrent submission can therefore fail with [`capacity_exhausted`](/docs/reference/concurrency/errors/capacity_exhausted/) while the first work item remains admitted. For multiple outstanding items, configure [`ExecutionResource::Options`](/docs/reference/concurrency/types/executionresource-options/) explicitly.

`shutdown()` closes admission, asks accepted work to stop, waits for its work and notifications, and joins its threads. Call it from an external owner. A callable that never returns can keep shutdown blocked indefinitely.
## Source code

- [ExecutionResource.hpp — public declarations and inline submission machinery](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp — worker, deadline, notification and shutdown implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency overview](/docs/domains/concurrency/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
- [Standard time and deadlines](/docs/standard/time/)
- [Platform support](/docs/domains/concurrency/platform-support/)
