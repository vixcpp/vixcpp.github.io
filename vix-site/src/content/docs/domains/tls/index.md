# TLS

TLS is an official integrated Vix.cpp Domain composed with [Network](/docs/domains/network/). `<vix/tls/TlsConfig.hpp>` configures trust and credentials; `<vix/tls/TlsChannel.hpp>` owns an authenticated stream over an exclusively transferred `TcpConnection`. The channel uses the Network provider for asynchronous progression. An unsuccessful handshake never authorizes fallback to plaintext.

## Client identity and server credentials

`TlsClientOptions::expected_peer` is required and distinguishes a DNS name from an IP address. Identity verification is independent of SNI. If no SNI name is supplied for a DNS identity, that identity is used by default. System trust roots are enabled by default; an explicit CA file may add trust. Disabling system roots requires an explicit CA file. `TlsClientConfig::create()` validates the options before a channel is created.

`TlsServerOptions` supplies a certificate chain file and private key file for `TlsServerConfig::create()`. Both client and server options select a minimum and maximum protocol version from TLS 1.2 and TLS 1.3, with those as the defaults. These settings control TLS negotiation; the application must still select a trustworthy endpoint and protect private-key files.

## Channel lifecycle

`TlsChannel::create_client(std::move(tcp), config)` and `create_server(...)` take ownership of an accepted or connected TCP transport. Call `handshake(OperationOptions)` and inspect its terminal completion before exchanging application bytes. `receive(span<byte>)` and `send(span<const byte>)` borrow buffers until terminal completion. A successful send means ciphertext was accepted by Network, not that the peer consumed the plaintext. Retire operations before releasing their buffers or channel ownership.

`shutdown()` performs a graceful `close_notify` exchange. Failure or cancellation closes the channel. `close()` is an immediate abortive close, while started Network children remain owned until terminal completion. A clean authenticated peer `close_notify` is distinguishable from raw TCP EOF without that alert; the latter is truncation evidence. Applications must not report a truncated exchange as successful merely because the socket closed.

The Domain's integration and native Toolchain support are official. Some capability and platform qualification remains narrower than that architectural status. The 3.0.0 Linux host archive includes managed cryptographic libraries needed by TLS consumers; deploy those runtime libraries with a shared-library executable after relocation. An HTTP-only consumer does not gain an OpenSSL dependency merely because TLS is installed.
