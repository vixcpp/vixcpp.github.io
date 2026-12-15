# vix::network::provider_in_use

**Header:** `<vix/network/Errors.hpp>` · **Domain:** `vix.network` · **Code:** `20`

```cpp
inline constexpr auto provider_in_use = vix::ErrorIdentity::define<"vix.network">(20);
```

Provider shutdown found live operations or resource leases.

## Handling

Observe terminal operations, close connections and listeners, then retry shutdown.

This is a runtime `ErrorIdentity`, not a Toolchain diagnostic. The same identity can arise from several native conditions; preserve the associated `Error` context rather than matching message text. An application protocol can also fail without this identity.

## Source code

- [Errors.hpp — public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Errors.hpp)
- [Network.cpp — public operation implementations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp)
- [Engine.cpp — operation progression and shutdown](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/troubleshooting/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
