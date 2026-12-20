# Types HTTP

Les entrées ci-dessous correspondent aux déclarations publiques HTTP explicitement installées. Les types internes d’état de l’analyseur et du transport sont des détails d’implémentation.

- [`vix::http::HeaderField`](/docs/reference/http/types/headerfield/)
- [`vix::http::Request`](/docs/reference/http/types/request/)
- [`vix::http::Response`](/docs/reference/http/types/response/)
- [`vix::http::StreamRequestHead`](/docs/reference/http/types/streamrequesthead/)
- [`vix::http::StreamBodyChunk`](/docs/reference/http/types/streambodychunk/)
- [`vix::http::Limits`](/docs/reference/http/types/limits/)
- [`vix::http::ExchangeOptions`](/docs/reference/http/types/exchangeoptions/)
- [`vix::http::ServerOptions`](/docs/reference/http/types/serveroptions/)
- [`vix::http::ServerSession`](/docs/reference/http/types/serversession/)
- [`vix::http::PersistentServerSession`](/docs/reference/http/types/persistentserversession/)
- [`vix::http::HttpsServerSession`](/docs/reference/http/types/httpsserversession/)

## Code source

- [Déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): interface prise en charge.
- [HttpApi.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): opérations HTTP en clair.
- [Https.hpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): interfaces de composition TLS.
- [HttpsApi.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): opérations HTTPS.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Modèle protocolaire HTTP](/docs/domains/http/protocol-model/)
- [Sessions et exécution](/docs/domains/http/sessions-and-execution/)
- [Domaine Network](/docs/domains/network/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
