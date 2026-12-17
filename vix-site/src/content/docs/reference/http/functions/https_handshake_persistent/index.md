# vix::http::https_handshake_persistent

**Header:** `<vix/http/Https.hpp>` · **Namespace:** `vix::http`

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<PersistentServerSession>>
https_handshake_persistent(vix::network::Provider &,
                           vix::network::TcpConnection &&,
                           const vix::tls::TlsServerConfig &,
                           ServerOptions = {});
```

## Parameters and outcome

`connection` must be an accepted TCP connection owned by `provider`. Preparation checks provider identity and copies `tls` and `options`. A preparation error leaves the connection with the caller; success transfers it to a lazy operation. Awaiting performs a server-side TLS handshake, then yields a serial HTTP/1.1 [`PersistentServerSession`](/docs/reference/http/types/persistentserversession/) on success. The handshake deadline is capped at 30 seconds from preparation; subsequent session operations have their own finite defaults.

<!-- version-history:persistent-https:start -->
## Version history

<p class="technical-scroll-hint">Scroll horizontally to see every column.</p>
<div class="technical-table-scroll" role="region" aria-label="persistent-https version history" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">Applies to</th><th scope="col"><a href="/docs/statuses/#behavior-status">Status</a></th><th scope="col">Observable behavior</th><th scope="col">Remaining limits</th></tr></thead><tbody><tr><td>3.0.0</td><td>Persistent HTTPS; client-initiated authenticated close after keep-alive responses</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Known issue</span></td><td>The client could receive complete HTTP responses yet observe an unexpected EOF while waiting for reciprocal TLS shutdown because the server retired the transport first.</td><td>This concerned TLS closure after responses; it does not imply that the completed HTTP messages were lost.</td></tr><tr><td>3.0.1</td><td>Persistent HTTPS receive paths, including buffered and streaming requests</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Addressed</span></td><td>The session recognizes authenticated peer closure before retirement and attempts the bounded reciprocal TLS shutdown sequence while operation state remains owned.</td><td>Incomplete headers or bodies still fail. Bare TCP EOF is not authenticated closure; cancellation and deadlines may interrupt shutdown.</td></tr></tbody></table></div>

Source for the behavior above: [Vix 3.0.0](https://github.com/vixcpp/vix/blob/53e3ca96b8f89355fa272e1c937568025de93f05/domains/http/src/PersistentSession.cpp) · [Vix 3.0.1](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/http/src/PersistentSession.cpp). Execution examples elsewhere on this page retain their stated versions.
<!-- version-history:persistent-https:end -->

## Ownership and lifetime

The operation owns the transferred connection. A successful session owns the TLS channel and transport, retaining any surplus HTTP input for later serial exchanges. Handshake failure, cancellation, or deadline expiry retires the transferred transport. This interface does not authenticate clients. Do not destroy a started operation awaiter before completion.

## Example

Here `connection` was already accepted from `provider`. The fragment requires `<utility>`. Check `pending` before awaiting its operation or treating `connection` as moved from.

```cpp
auto pending = vix::http::https_handshake_persistent(
    provider, std::move(connection), server_config);
```

## Source code

The links below identify the earlier reference inventory snapshot. The version history above links to the published Vix 3.0.1 persistent-session implementation.

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp#L63): public declaration.
- [Implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): operation preparation and completion.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [HTTPS and security](/docs/domains/http/https-and-security/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
