# vix::network::connection_aborted

**Header:** `<vix/network/Errors.hpp>` · **Domain:** `vix.network` · **Code:** `28`

```cpp
inline constexpr auto connection_aborted = vix::ErrorIdentity::define<"vix.network">(28);
```

The operating system reported that a TCP connection was aborted. This can be observed during connection handling or communication, depending on the backend and native error. It differs from ordinary stream end, which a nonempty receive buffer reports as successful reception of zero bytes.

## Handling

Retire the affected exchange or connection according to its operation contract. A send may have transferred data before the abort was observed, so repeating an application message requires application-level reasoning.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic. Preserve the accompanying [`Error`](/docs/reference/standard/types/error/) context rather than matching message text.

## Example

Here `completion` is the result of an awaited TCP connection or I/O operation. Inspect its status before accessing `error()`.

```cpp
if (completion.status() == vix::CompletionStatus::Failure &&
    completion.error().identity() == vix::network::connection_aborted)
{
    // Retire the interrupted connection.
}
```

## Source code

- [Errors.hpp: public identity](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Errors.hpp#L341)
- [PosixSocket.cpp: native or operation behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/PosixSocket.cpp)
- [WindowsSocket.cpp: native or operation behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/WindowsSocket.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/troubleshooting/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
