# vix::network::network_unreachable

**Header:** `<vix/network/Errors.hpp>` · **Domain:** `vix.network` · **Code:** `29`

```cpp
inline constexpr auto network_unreachable = vix::ErrorIdentity::define<"vix.network">(29);
```

The OS reports no route to the target network.

## Handling

Check local routing and endpoint selection; retry policy belongs to the application.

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
