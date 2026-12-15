# vix::process::errors::unsupported_capability

**Header:** `<vix/process/Errors.hpp>` · **Domain:** `vix.process` · **Code:** `20`

```cpp
inline constexpr auto unsupported_capability = ErrorIdentity::define<"vix.process">(20);
```

The requested Process operation is unavailable on the selected platform. The current WASI Preview 2 provider returns this identity from `spawn()` because it cannot create native child processes. The public declarations remain available there, but a successful `Process` cannot be obtained through that provider.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic code. The associated `Error` may carry an operating-system code or more context. Match the identity to classify the failure; do not match incidental message text.

## Handling

The WASI Preview 2 provider exposes the declaration but cannot create native child processes. Select a supported host or use a host-specific facility outside this API.

## Example

```cpp
auto started = vix::process::spawn(spec);
if (!started)
{
    if (started.error().identity() == vix::process::errors::unsupported_capability)
    {
        // This host cannot perform the requested process operation.
    }
}
```

Here `spec` is a configured `vix::process::ProcessSpec`. This classification differs from an ordinary launch failure on a host that supports child processes.

The identity classifies a Process Domain error value. A child may also print its own error text or exit nonzero without producing this identity. Native error details and exact message wording can vary by platform.

## Source code

- [Errors.hpp: public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Errors.hpp#L480)
- [WASI provider: unsupported launch boundary](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWasiUnsupported.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Troubleshooting](/docs/domains/process/troubleshooting/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
