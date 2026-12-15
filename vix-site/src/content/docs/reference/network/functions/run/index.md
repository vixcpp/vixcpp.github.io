# vix::network::run<T>()

**Header:** `<vix/network/Provider.hpp>` · **Namespace:** `vix::network`

```cpp
template <class T>
vix::Result<vix::Completion<T>> run(Provider &, Operation<T> &&);
```

`T` is the successful result type, including `void`. The provider must be available and the rvalue Operation is consumed exactly once. This call starts and observes one operation. It blocks the caller until terminal completion or returns an outer `Result` failure if runner admission/setup fails. The returned inner `Completion` must be checked independently for Success, Failure or Cancelled.

A background provider progresses through its reactor and continuation workers while `run()` waits. A cooperative provider's owner thread drives blocking progress turns during `run()`. Reentrant calls from a provider progress context are rejected with `operation_in_progress`; a stopped provider reports `provider_stopped`. WASI Preview 2 cooperative blocking runner is unsupported. This helper is not a general coroutine scheduler and should not be used to abandon an incomplete started operation.

The operation's cancellation and deadline options govern its waiting and I/O progression. Without them, a peer that makes no progress can leave this call blocked. `run()` owns its awaiter until terminalization, so any borrowed send or receive buffer must remain valid for the whole call. See the [complete loopback program](/docs/domains/network/getting-started/) for both levels of result checking.

## Source code

- [Provider.hpp — public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Provider.hpp)
- [Network.cpp — public operation implementations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp)
- [Engine.cpp — operation progression and shutdown](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/providers-and-progress/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
