# vix::network::unsupported

**Header:** `<vix/network/Errors.hpp>` · **Domain:** `vix.network` · **Code:** `25`

```cpp
inline constexpr auto unsupported = vix::ErrorIdentity::define<"vix.network">(25);
```

The selected platform or provider mode does not implement the requested capability.

## Handling

Choose an implemented mode; WASI has no background provider or blocking run helper.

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
