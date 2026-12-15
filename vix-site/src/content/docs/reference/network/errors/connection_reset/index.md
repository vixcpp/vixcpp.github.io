# vix::network::connection_reset

**Header:** `<vix/network/Errors.hpp>` · **Domain:** `vix.network` · **Code:** `27`

```cpp
inline constexpr auto connection_reset = vix::ErrorIdentity::define<"vix.network">(27);
```

The operating system reported a reset of an established TCP connection during communication. This is an error rather than the orderly end-of-stream represented by a successful zero-byte receive into a nonempty buffer. A send may have transferred a prefix before failure.

## Handling

Retire the affected connection according to its operation contract. The identity does not reveal how much data the remote application received or processed; an application protocol must determine whether retry is safe.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic. Preserve the associated [`Error`](/docs/reference/standard/types/error/) context rather than matching message text.

## Example

Here `completion` is the result of an awaited TCP I/O operation.

```cpp
if (completion.status() == vix::CompletionStatus::Failure &&
    completion.error().identity() == vix::network::connection_reset)
{
    // Retire the interrupted connection.
}
```

## Source code

- [Errors.hpp: public identity](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Errors.hpp#L321)
- [PosixSocket.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/PosixSocket.cpp)
- [WindowsSocket.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/WindowsSocket.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/troubleshooting/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
