# Fonctions HTTP

Les fonctions ci-dessous préparent un échange client ou une admission serveur. Chacune retourne un `vix::Result` contenant une opération Network différée si la préparation réussit. Attendez l’opération pour démarrer la communication, puis examinez son `vix::Completion`. Une erreur de préparation survient avant l’existence de cette opération.

| Fonction | Transport et rôle | Résultat de l’opération réussie |
| --- | --- | --- |
| [`exchange()`](/docs/reference/http/functions/exchange/) | Client TCP en clair | Une `Response` possédée |
| [`accept()`](/docs/reference/http/functions/accept/) | Serveur TCP en clair | Une `ServerSession` limitée à une requête |
| [`accept_persistent()`](/docs/reference/http/functions/accept_persistent/) | Serveur TCP en clair | Une `PersistentServerSession` séquentielle |
| [`https_exchange()`](/docs/reference/http/functions/https_exchange/) | Client TLS | Une `Response` possédée après authentification du serveur |
| [`https_accept()`](/docs/reference/http/functions/https_accept/) | Serveur TLS | Une `HttpsServerSession` limitée à une requête |
| [`https_handshake()`](/docs/reference/http/functions/https_handshake/) | Serveur TLS sur une connexion acceptée | Une `HttpsServerSession` limitée à une requête |
| [`https_handshake_persistent()`](/docs/reference/http/functions/https_handshake_persistent/) | Serveur TLS sur une connexion acceptée | Une `PersistentServerSession` séquentielle |

Les deux fonctions de négociation acceptent une connexion TCP déjà acceptée et ne transfèrent sa propriété qu’après une préparation réussie. Les fonctions d’admission serveur conservent la socket d’écoute pendant l’admission ; une session réussie possède son transport accepté. Consultez la page de chaque fonction pour ses règles d’échéance et d’échec.

## Exemple

Le fragment suivant prépare un échange HTTP en clair. `provider` et `endpoint` sont des objets Network existants. Le champ `Host` est une métadonnée HTTP, non une identité de référence TLS.

```cpp
vix::http::Request request;
request.headers.push_back({"Host", "peer.example"});
auto prepared = vix::http::exchange(provider, endpoint, request);
```

Vérifiez `prepared` avant d’attendre son opération. La préparation n’établit pas de connexion.

## Code source

- [Déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): interface prise en charge.
- [HttpApi.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): fonctions HTTP en clair.
- [Https.hpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): fonctions publiques de composition TLS.
- [HttpsApi.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): implémentation de la composition TLS.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Modèle protocolaire HTTP](/docs/domains/http/protocol-model/)
- [Sessions et exécution](/docs/domains/http/sessions-and-execution/)
- [Domaine Network](/docs/domains/network/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
