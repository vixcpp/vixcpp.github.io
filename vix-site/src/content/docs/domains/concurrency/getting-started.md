## Getting started {#getting-started}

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

The output was observed with Vix 3.0.2 on Linux x86-64. A first direct-source invocation may also show compilation progress. `create()` returns a [`Result<ExecutionResource>`](/docs/reference/standard/types/result/) because worker creation can fail. `submit()` returns a separate result: acceptance is not successful execution. `take_completion()` waits for terminal publication, then transfers the single stored [`Completion<int>`](/docs/reference/standard/types/completion/) to the caller. Its status must be inspected before taking the value.

The default resource has one work worker and no extra pending allowance. A second concurrent submission can therefore fail with [`capacity_exhausted`](/docs/reference/concurrency/errors/capacity_exhausted/) while the first work item remains admitted. For multiple outstanding items, configure [`ExecutionResource::Options`](/docs/reference/concurrency/types/executionresource-options/) explicitly.

`shutdown()` closes admission, asks accepted work to stop, waits for its work and notifications, and joins its threads. Call it from an external owner. A callable that never returns can keep shutdown blocked indefinitely.

### A native project with two workers {#getting-started--a-native-project-with-two-workers}

The following project declares the published `Concurrency` SDK component in [`[targets.sdk]`](/docs/toolchain/manifests/vix-toml/#field-targets-sdk). Save the manifest and source in this layout:

```text
concurrency-sums/
├── vix.toml
└── src/
    └── main.cpp
```

**vix.toml**

```toml
format = 1

[project]
name = "concurrency-sums"
cxx-standard = "c++20"

[[targets]]
name = "sums"
kind = "executable"
sources = ["src/main.cpp"]

[targets.sdk]
private = ["Concurrency"]
```

**src/main.cpp**

```cpp
#include <array>
#include <vix/Print.hpp>
#include <vix/concurrency.hpp>

int main()
{
    const std::array<int, 4> values{1, 2, 3, 4};
    auto created = vix::concurrency::ExecutionResource::create({2, 0});
    if (!created)
    {
        return 1;
    }
    auto resource = created.take();
    auto left = resource.submit([values]
    {
        return values[0] + values[1];
    });
    auto right = resource.submit([values]
    {
        return values[2] + values[3];
    });
    if (!left || !right)
    {
        return 2;
    }
    auto left_result = left.value().take_completion();
    auto right_result = right.value().take_completion();
    auto stopped = resource.shutdown();
    if (!left_result || !right_result || !stopped)
    {
        return 3;
    }
    if (left_result.value().status() != vix::CompletionStatus::Success ||
        right_result.value().status() != vix::CompletionStatus::Success)
    {
        return 4;
    }
    return vix::print("total:", left_result.value().take() + right_result.value().take()) ? 0 : 5;
}
```

**Terminal (Linux x86-64, Vix 3.0.2)**

```console
$ vix build
Compiling sums...
Compiling sums 2.81s
Linking sums 0.10s
Finished debug build in 2.98s
$ vix run
Compiling sums...
Compiling sums 5.08s
Linking sums 0.16s
total: 10
```

The [`vix build`](/docs/toolchain/commands/build/) and [`vix run`](/docs/toolchain/commands/run/) transcript was observed with the stable distribution. Compilation timings and progress vary by machine; the program's `total: 10` is deterministic. Two workers permit the two sums to run in parallel but do not promise that they actually overlap. Each callable captures its own copy of the four integers; the program takes both terminal results, checks their statuses, and then shuts down the resource. For a library target whose consumers need Concurrency, use the manifest's public SDK visibility instead of this executable's private visibility.

<a id="getting-started--source-code"></a><a id="getting-started--related-documentation"></a>
