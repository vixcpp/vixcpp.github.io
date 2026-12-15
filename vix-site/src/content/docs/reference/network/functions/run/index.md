# vix::network::run<T>()

**Header:** `<vix/network/Provider.hpp>` · **Namespace:** `vix::network`

```cpp
template <class T>
vix::Result<vix::Completion<T>> run(Provider &, Operation<T> &&);
```

`T` is the successful result type, including `void`. `provider` must own the operation, and the rvalue [`Operation<T>`](/docs/reference/network/types/operation/) is consumed exactly once. The call admits and starts one operation, then blocks the calling thread until terminal completion. A failed outer `Result` means runner admission or setup failed. A successful outer `Result` contains a `Completion<T>` that can be successful, failed, or cancelled.

A background provider progresses through its reactor and continuation workers while `run()` waits. A cooperative provider's owner thread drives blocking progress turns during `run()`. Reentrant calls from a provider progress context are rejected with `operation_in_progress`; a stopped provider reports `provider_stopped`. WASI Preview 2 cooperative blocking runner is unsupported. This helper is not a general coroutine scheduler and should not be used to abandon an incomplete started operation.

The operation's cancellation and deadline options govern its waiting and I/O progression. Without them, a peer that makes no progress can leave this call blocked. `run()` owns its awaiter until terminal completion, so any borrowed send or receive buffer must remain valid for the whole call.

## Example

```cpp
auto observed = vix::network::run(provider, provider.connect(endpoint));

if (!observed)
{
    // The runner could not start the operation.
}
else
{
    auto completion = observed.take();

    if (completion.status() == vix::CompletionStatus::Success)
    {
        auto connection = completion.take();
        // Use the connected transport.
    }
    else if (completion.status() == vix::CompletionStatus::Failure)
    {
        const vix::Error &error = completion.error();
        // Handle the connection failure.
    }
    else
    {
        // The operation was cancelled.
    }
}
```

Here `provider` and `endpoint` are existing objects. The outer `Result` and inner `Completion` describe different failure stages. See the [complete loopback program](/docs/domains/network/getting-started/) for setup and cleanup.

## Source code

- [Provider.hpp: declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Provider.hpp#L115)
- [Provider.hpp: template implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Provider.hpp#L1022)
- [Engine.cpp: provider progress and admission](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/providers-and-progress/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
