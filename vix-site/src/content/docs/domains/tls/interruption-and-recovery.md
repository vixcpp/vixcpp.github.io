## TLS interruption and recovery {#interruption-and-recovery}

An operation can end in success, a TLS or Network failure, or a cancelled completion. A deadline is a monotonic bound checked during progress; its terminal failure uses Network's [`timed_out`](/docs/reference/network/errors/timed_out/), not a TLS-specific deadline identity. A cancellation request can lose a race to success or failure. Neither cancellation nor timeout retracts data already passed to the transport.

The Network [`Operation<T>`](/docs/reference/network/types/operation/) returned by each TLS method is lazy. Constructing it does not start I/O. Drive it with [`run()`](/docs/reference/network/functions/run/) or a correctly owned coroutine, inspect the outer [`Result<Completion<T>>`](/docs/reference/standard/types/result/), and then inspect the inner [`Completion<T>`](/docs/reference/standard/types/completion/). A failed outer result concerns operation execution or provider use; a failed inner completion carries the operation's terminal error. A `Cancelled` inner status has no TLS error identity.

### Recovery decisions {#interruption-and-recovery--recovery-decisions}

| Operation and point | Possible effects before terminal completion | Reuse decision |
| --- | --- | --- |
| Handshake before TLS engine entry | No TLS handshake bytes entered the engine for this attempt. | A narrowly established pre-entry interruption can leave a retryable channel. The public API has no phase query; when uncertain, retire it. |
| Handshake after engine entry | Negotiation bytes can have crossed TCP. | Failure, cancellation or timeout invalidates the channel. Create a fresh TCP connection for another attempt. |
| Receive before or during parsing | Ciphertext and decrypted bytes may be buffered internally; an incomplete application frame remains the application's responsibility. | A recoverable interruption can retain parser state. Inspect the terminal outcome before any new receive; a transport or protocol failure invalidates the channel. |
| Send before engine entry | No plaintext from this call entered TLS. | The channel can remain usable if no other failure intervened. Do not infer this phase from a generic failure. |
| Send after engine entry | Some plaintext may have been consumed; ciphertext may have been accepted by Network. There is no partial plaintext count in the public result. | Interruption conservatively invalidates the channel. A blind replay can duplicate application effects. |
| Shutdown at any stage | The local `close_notify` may already have been sent; the peer alert may still be absent. | Every terminal outcome retires the channel. Only success establishes the public bidirectional shutdown result. |
| Transport failure or abortive `close()` | TCP may have delivered a prefix; no authenticated closure is established. | Release the channel and handle the application transaction as uncertain unless the application protocol proves more. |

Borrowed send and receive buffers remain valid through **terminal completion**, including while cancellation is pending and Network child operations drain. Do not free or reallocate them when merely calling [`CancellationSource::request_cancel()`](/docs/reference/standard/types/cancellationsource/#request-cancel). A cooperative provider must be polled on its owner thread for cancellation and deadlines to be observed. Deadlines do not promise hard real-time response.

For requests with side effects, design an application transaction identifier or acknowledgment before using retries. A TLS error describes the secure transport outcome; it cannot decide whether a remote application committed a change.

### Source code {#interruption-and-recovery--source-code}

- [Public TLS operation declarations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/TlsChannel.hpp).
- [Channel progress and retirement](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/PrivateChannel.cpp).

### Related documentation {#interruption-and-recovery--related-documentation}

- [Cancellation and deadlines](/docs/domains/tls/#cancellation-and-deadlines)
- [Handshake and lifecycle](/docs/domains/tls/#handshake-and-lifecycle)
- [Ownership and concurrency](/docs/domains/tls/#ownership-and-concurrency)
- [Network operation outcomes](/docs/domains/network/#operation-outcomes)

### Specifications and external references {#interruption-and-recovery--specifications-and-external-references}

- [TLS 1.3, RFC 9846](https://www.rfc-editor.org/info/rfc9846/)
