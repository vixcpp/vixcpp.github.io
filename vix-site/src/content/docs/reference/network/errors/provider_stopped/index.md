# vix::network::provider_stopped

**Header:** `<vix/network/Errors.hpp>` · **Domain:** `vix.network` · **Code:** `22`

```cpp
inline constexpr auto provider_stopped = vix::ErrorIdentity::define<"vix.network">(22);
```

An operation was requested after its provider stopped or lost lifecycle authority, or a queued operation could not be accepted by a running provider. `run()` and cooperative `poll()` can also report this identity for an unavailable provider.

## Handling

Keep the provider available until dependent operations complete. After successful shutdown, create a new provider for new work; do not treat a stopped provider as restartable without an explicit public contract.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic. Preserve the associated [`Error`](/docs/reference/standard/types/error/) context rather than matching message text.

## Example

Here `provider` is a cooperative Network provider. `poll()` is not the progress API for a threaded provider.

```cpp
auto progress = provider.poll();
if (!progress && progress.error().identity() == vix::network::provider_stopped)
{
    // Stop driving this provider.
}
```

## Source code

- [Errors.hpp: public identity](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/Errors.hpp#L211)
- [Network.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Network.cpp)
- [Engine.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Engine.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/troubleshooting/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
