# Cancellation and deadlines

Every public channel operation accepts [`network::OperationOptions`](/docs/reference/network/types/operationoptions/): a Standard cancellation token and optional monotonic deadline. The operation remains lazy until started. A winning cancellation request produces a `Cancelled` completion; deadline expiry produces `Failure` with Network's [`timed_out`](/docs/reference/network/errors/timed_out/) identity. Cancellation is a request observed during provider progress, not forced thread or process termination. A cooperative provider must be polled to observe it.

| Operation | Interruption after protocol progress | Reuse rule |
| --- | --- | --- |
| Handshake | Partial handshake records may already have crossed Network. | After engine entry, failure, cancellation or timeout invalidates the channel. |
| Receive | The driver may retain ciphertext and parser state when interruption occurs at a recoverable point. | A terminal completion releases the borrowed output span; inspect outcome before deciding to continue. Transport/protocol failure invalidates. |
| Send | Plaintext may already have entered OpenSSL and ciphertext may have reached Network. | After engine entry, interruption conservatively invalidates; never blindly resend the same application message. |
| Shutdown | A `close_notify` may have been sent before interruption. | Any terminal shutdown outcome retires the channel; do not retry it as an open stream. |

One deadline applies to the complete public operation and is passed into its child Network work. Waiting, scheduling, TLS processing and transport progress consume the same remaining time. No exact wake-up latency is promised. A terminal parent completion follows retirement of the child work it owns; only then may borrowed input or output storage be reclaimed. An expired deadline cannot undo bytes or alerts already transmitted.

With an existing `provider` and `channel`, set a deadline before starting the handshake. `run()` drives the lazy operation and returns the operation's completion through a `Result`; inspect both layers before using the channel for application data.

```cpp
vix::network::OperationOptions options;
options.deadline = vix::Deadline::after(vix::Duration::milliseconds(5000));

auto outcome = vix::network::run(provider, channel.handshake(options));
```

This fragment requires `<vix/Deadline.hpp>`, `<vix/Duration.hpp>`, `<vix/network/Provider.hpp>` and `<vix/tls/TlsChannel.hpp>`. It was syntax-checked with the installed SDK. A failed or cancelled handshake requires the lifecycle decision described in [Handshake and channel lifecycle](/docs/domains/tls/handshake-and-lifecycle/).

The application should set operation-specific deadlines according to its protocol, avoid treating timeout as a peer acknowledgment, and coordinate cancellation with its own shutdown sequence. Timing races can select a native outcome, cancellation or deadline. Do not assume that an observed cancellation means the peer saw no data.

## Source code

- [TLS configuration declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsConfig.hpp): client and server options and context handles.
- [TLS channel declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsChannel.hpp): transport association and secure stream operations.
- [Configuration implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/TlsConfig.cpp): validation, trust loading, version bounds and OpenSSL context setup.
- [Channel implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/PrivateChannel.cpp): handshake, I/O, cancellation and shutdown orchestration.
- [OpenSSL driver](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/OpenSslDriver.cpp): provider calls and verification classification.

## Related documentation

- [TLS overview](/docs/domains/tls/)
- [TLS API reference](/docs/reference/tls/)
- [Network Domain](/docs/domains/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
- [Diagnostics](/docs/diagnostics/)

## Specifications and external references

- [TLS 1.3, RFC 9846](https://www.rfc-editor.org/info/rfc9846/): current TLS 1.3 specification; it supersedes RFC 8446 and RFC 5246.
- [Service identity in TLS, RFC 9525](https://www.rfc-editor.org/info/rfc9525/): identity concepts; Vix exposes a narrower DNS/IP policy.
- [OpenSSL 3.5 documentation](https://docs.openssl.org/3.5/): provider behavior. Vix exposes only the configuration documented here.
