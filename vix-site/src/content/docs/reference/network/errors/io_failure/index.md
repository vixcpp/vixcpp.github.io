# vix::network::io_failure

**Header:** `<vix/network/Errors.hpp>` · **Domain:** `vix.network` · **Code:** `18`

```cpp
inline constexpr auto io_failure = vix::ErrorIdentity::define<"vix.network">(18);
```

A native socket, reactor, or network I/O operation failed without a more specific Network identity. This is a broad operational category; the associated error message and affected operation provide necessary context.

## Handling

Preserve the returned `Error` and inspect the operation that failed. Do not infer that no bytes were transferred from this identity alone, especially after a send or receive was started. Resource cleanup follows the affected connection or provider contract.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic. Preserve the associated [`Error`](/docs/reference/standard/types/error/) context rather than matching message text.

## Example

Here `completion` is an awaited TCP I/O outcome. A separate preparation `Result` can also report this identity.

```cpp
if (completion.status() == vix::CompletionStatus::Failure &&
    completion.error().identity() == vix::network::io_failure)
{
    // Keep the returned Error with the operation context.
}
```

## Source code

- [Errors.hpp: public identity](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Errors.hpp#L120)
- [Network.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp)
- [PosixSocket.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/PosixSocket.cpp)
- [WindowsSocket.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/WindowsSocket.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/troubleshooting/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
