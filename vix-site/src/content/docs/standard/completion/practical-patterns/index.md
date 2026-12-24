## Completion practical patterns {#practical-patterns}

The [introductory examples](/docs/standard/completion/#terminal-outcomes) isolate individual outcomes. In an application, first define what reaching Success means and what an interrupted operation may leave behind. Then select a payload that represents the promised result. Partial work is not automatically included in Cancelled.

### Process a collection cooperatively {#practical-patterns--process-a-collection-cooperatively}

The application checks its token before each item. This example computes an all-or-nothing **returned total**; the loop could still have produced external effects in a real application, which would need their own cleanup or reporting policy.

**main.cpp**

```cpp
#include <vector>
#include <vix/Cancellation.hpp>
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

vix::Completion<int> total(const std::vector<int>& values, vix::CancellationToken token)
{
    int sum = 0;
    for (int value : values)
    {
        if (token.is_cancel_requested())
        {
            return vix::Completion<int>::cancelled();
        }
        sum += value;
    }
    return sum;
}

int main()
{
    const std::vector<int> values{2, 3, 4};
    vix::CancellationSource source;
    auto finished = total(values, source.token());
    (void)source.request_cancel();
    auto stopped = total(values, source.token());

    if (finished.status() != vix::CompletionStatus::Success ||
        stopped.status() != vix::CompletionStatus::Cancelled)
    {
        return 1;
    }

    return vix::print(finished.take(), stopped.status() == vix::CompletionStatus::Cancelled) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
9 true
```

The request arrived after the first call finished. It cannot rewrite `finished` from Success to Cancelled. This example's integer addition is limited to the small values shown; a production implementation must define overflow handling and cancellation granularity.

### Batch reports {#practical-patterns--batch-reports}

A batch may finish as a whole while some items fail. `Completion<Result<int>>` is valid if the successful payload is deliberately a per-item result, but for many items a collection of results is clearer. The outer Completion describes completion of the batch, while the inner results describe individual items. Do not turn an item failure into an outer Failure unless the batch contract says that item is essential.

**main.cpp**

```cpp
#include <vector>
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

constexpr auto rejected_item = vix::ErrorIdentity::define<"example.batch">(1);

vix::Completion<std::vector<vix::Result<int>>> process_batch()
{
    std::vector<vix::Result<int>> items;
    items.emplace_back(10);
    items.emplace_back(vix::Error(rejected_item, "item rejected"));
    items.emplace_back(30);
    return items;
}

int main()
{
    auto batch = process_batch();
    if (batch.status() != vix::CompletionStatus::Success)
    {
        return 1;
    }

    for (const auto& item : batch.value())
    {
        if (item)
        {
            if (!vix::print("Success", item.value()))
            {
                return 2;
            }
        }
        else
        {
            if (!vix::print("Failure", item.error().message()))
            {
                return 3;
            }
        }
    }
    return 0;
}
```

**Terminal**

```console
$ vix main.cpp
Success 10
Failure item rejected
Success 30
```

The batch reached its objective of producing a complete report; the second item failed. `batch.value()` borrows that report. Each Result retains its own success/failure state, independent of the outer Completion. If cancellation stops a real batch before the report is complete, decide explicitly whether to return a partial report, store progress elsewhere, or return Cancelled without one.

### Owned resources and no-value operations {#practical-patterns--owned-resources-and-no-value-operations}

Use [`take()`](/docs/standard/completion/#values-and-ownership) to transfer an owned resource exactly once. Use [`Completion<void>`](/docs/standard/completion/#without-values) for success without a meaningful payload. A successful close can still have produced effects before a later, separate operation is cancelled.

### A real Domain boundary {#practical-patterns--a-real-domain-boundary}

The [Concurrency getting-started program](/docs/domains/concurrency/#getting-started) compiles against Vix 3.0.2 and exercises a real `WorkHandle<int>::take_completion()`. Resource creation, work admission, and completion retrieval each return a Result; only the retrieved Completion describes the callable's terminal outcome. The example checks each layer and shuts down its resource. Reuse that program when learning the provider lifecycle.

In Vix Network, [`run(provider, operation)`](/docs/reference/network/functions/run/) returns `Result<Completion<T>>`. Inspect the outer Result first: its failure concerns execution of the operation through the provider. On outer success, inspect the inner Completion's `status()` for the network operation's terminal outcome. A successful outer Result does not imply successful I/O. The exact timeout, buffer, and cancellation consequences belong to each [Network operation](/docs/reference/network/types/operation/), not to Completion.
