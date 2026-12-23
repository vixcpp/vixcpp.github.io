# vix::network::close_failed

**Header:** `<vix/network/Errors.hpp>` · **Domain:** `vix.network` · **Code:** `19`

```cpp
inline constexpr auto close_failed = vix::ErrorIdentity::define<"vix.network">(19);
```

The operating system reported a failure while closing an owned TCP connection or listener socket. Explicit `close()` returns this identity; ordinary destructor cleanup cannot report its result to the caller.

## Handling

The implementation records the close failure, so a repeated `close()` on the same state returns that recorded error. The socket handle has already been removed from the wrapper before the native close result is reported. Preserve the error for diagnostics; do not assume a retry of `close()` repeats the native close.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic. Preserve the accompanying [`Error`](/docs/reference/standard/types/error/) context rather than matching message text.

## Example

Here `connection` is an owned `TcpConnection` with no active read or write. `close()` can instead report `operation_in_progress` while an operation is active.

```cpp
auto closed = connection.close();
if (!closed && closed.error().identity() == vix::network::close_failed)
{
    // Record the native close failure.
}
```

## Source code

- [Errors.hpp: public identity](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/Errors.hpp#L140)
- [Network.cpp: native or operation behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Network.cpp#L115)

## Related documentation

- [Network concepts](/docs/domains/network/troubleshooting/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
