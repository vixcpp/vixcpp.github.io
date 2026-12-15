# vix::network::timed_out

**Header:** `<vix/network/Errors.hpp>` · **Domain:** `vix.network` · **Code:** `21`

```cpp
inline constexpr auto timed_out = vix::ErrorIdentity::define<"vix.network">(21);
```

A Network operation reached its configured deadline before an accepted successful outcome, or the native socket layer reported a timeout. Deadline expiry is a failure completion rather than `Cancelled`. The identity alone does not distinguish the two sources. A timed-out send may already have transferred bytes.

## Handling

Observe the terminal completion before reusing its buffers. A timeout does not automatically close the TCP connection. Decide separately whether to keep or close the resource; do not assume the peer did not receive data.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic. Preserve the associated [`Error`](/docs/reference/standard/types/error/) context rather than matching message text.

## Example

Here `completion` is an awaited TCP I/O outcome. Its failure does not imply zero transfer.

```cpp
if (completion.status() == vix::CompletionStatus::Failure &&
    completion.error().identity() == vix::network::timed_out)
{
    // Decide whether the connection and application exchange can continue.
}
```

## Source code

- [Errors.hpp: public identity](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Errors.hpp#L191)
- [Engine.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp)
- [PosixSocket.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/PosixSocket.cpp)
- [WindowsSocket.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/WindowsSocket.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/troubleshooting/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
