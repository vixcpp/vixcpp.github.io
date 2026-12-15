# vix::network::invalid_port

**Header:** `<vix/network/Address.hpp>` · **Domain:** `vix.network` · **Code:** `2`

```cpp
inline constexpr auto invalid_port = vix::ErrorIdentity::define<"vix.network">(2);
```

Endpoint port exceeds 65535, or a connect operation targets port zero.

## Handling

Choose a port in range; use zero only when requesting an OS-assigned local listener port.

This is a runtime `ErrorIdentity`, not a Toolchain diagnostic. The same identity can arise from several native conditions; preserve the associated `Error` context rather than matching message text. An application protocol can also fail without this identity.

## Source code

- [Address.hpp — public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Address.hpp)
- [Network.cpp — public operation implementations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp)
- [Engine.cpp — operation progression and shutdown](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/troubleshooting/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
