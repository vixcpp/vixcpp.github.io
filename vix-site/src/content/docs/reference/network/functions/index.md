# Network functions

The public free function `run<T>()` is a synchronous bridge for one Network operation. Network addresses, providers, connections, and listeners expose their other operations as members of their respective public types.

- [`run<T>()`](/docs/reference/network/functions/run/): synchronous bridge for one asynchronous operation.

## Source code

- [Provider.hpp: public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Provider.hpp)
- [Provider.hpp: `run<T>()` implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Provider.hpp#L1022)
- [Engine.cpp: provider progress and admission](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/providers-and-progress/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
