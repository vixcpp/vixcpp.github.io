# vix::network::network_unreachable

**Header:** `<vix/network/Errors.hpp>` · **Domain:** `vix.network` · **Code:** `29`

```cpp
inline constexpr auto network_unreachable = vix::ErrorIdentity::define<"vix.network">(29);
```

The operating system reported that it has no route to the selected destination network. This is distinct from `host_unreachable`, which can be returned when a network route exists but the destination host cannot be reached.

## Handling

Check the selected endpoint and local route or interface configuration. A later attempt may succeed if network conditions change, but this identity does not promise when that might happen.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic. Preserve the associated [`Error`](/docs/reference/standard/types/error/) context rather than matching message text.

## Example

Here `completion` is the result of an awaited connection attempt.

```cpp
if (completion.status() == vix::CompletionStatus::Failure &&
    completion.error().identity() == vix::network::network_unreachable)
{
    // Report the native routing failure.
}
```

## Source code

- [Errors.hpp: public identity](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Errors.hpp#L362)
- [PosixSocket.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/PosixSocket.cpp)
- [WindowsSocket.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/WindowsSocket.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/troubleshooting/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
