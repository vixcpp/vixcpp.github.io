# HTTP functions

The functions below prepare one client exchange or one server admission. Each returns a `vix::Result` containing a lazy Network operation on successful preparation. Await the operation to start communication, then inspect its `vix::Completion`. A preparation error occurs before that operation exists.

| Function | Transport and role | Successful operation result |
| --- | --- | --- |
| [`exchange()`](/docs/reference/http/functions/exchange/) | Plain TCP client | One owned `Response` |
| [`accept()`](/docs/reference/http/functions/accept/) | Plain TCP server | One-request `ServerSession` |
| [`accept_persistent()`](/docs/reference/http/functions/accept_persistent/) | Plain TCP server | Serial `PersistentServerSession` |
| [`https_exchange()`](/docs/reference/http/functions/https_exchange/) | TLS client | One owned `Response` after server authentication |
| [`https_accept()`](/docs/reference/http/functions/https_accept/) | TLS server | One-request `HttpsServerSession` |
| [`https_handshake()`](/docs/reference/http/functions/https_handshake/) | TLS server on an accepted connection | One-request `HttpsServerSession` |
| [`https_handshake_persistent()`](/docs/reference/http/functions/https_handshake_persistent/) | TLS server on an accepted connection | Serial `PersistentServerSession` |

The two handshake functions accept an already accepted TCP connection and transfer ownership only after successful preparation. Server admission functions retain the listener during admission; a successful session owns its accepted transport. See each function for its deadline and failure rules.

## Example

The following fragment prepares a plain HTTP exchange. `provider` and `endpoint` are existing Network objects. The `Host` field is HTTP metadata, not a TLS reference identity.

```cpp
vix::http::Request request;
request.headers.push_back({"Host", "peer.example"});
auto prepared = vix::http::exchange(provider, endpoint, request);
```

Check `prepared` before awaiting its operation. Preparation does not establish a connection.

## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): supported interface.
- [HttpApi.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): plain HTTP functions.
- [Https.hpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): public TLS composition functions.
- [HttpsApi.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): TLS composition implementation.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [Sessions and execution](/docs/domains/http/sessions-and-execution/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
