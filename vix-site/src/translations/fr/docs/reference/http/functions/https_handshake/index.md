# vix::http::https_handshake

**En-tête :** `<vix/http/Https.hpp>` · **Espace de noms :** `vix::http`

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<HttpsServerSession>>
https_handshake(vix::network::Provider &, vix::network::TcpConnection &&,
                const vix::tls::TlsServerConfig &, ServerOptions = {});
```

## Paramètres et résultat

`connection` doit être une connexion TCP acceptée et possédée par `provider`. La préparation vérifie l’identité du fournisseur et copie `tls` et `options`. Si elle échoue, l’appelant conserve la connexion. En cas de réussite, la propriété est transférée dans une opération différée et la connexion déplacée ne doit plus être utilisée. Attendre l’opération effectue la négociation TLS côté serveur et ne retourne une [`HttpsServerSession`](/docs/reference/http/types/httpsserversession/) destinée à une requête qu’après la réussite de cette négociation. L’échéance effective est la plus proche de l’échéance de l’appelant et de 30 secondes après la préparation.

## Propriété et durée de vie

L’opération possède la connexion TCP transférée ; la session achevée possède son canal TLS et le transport sous-jacent. Un échec de négociation, une annulation ou une échéance expirée met fin au transport transféré. Cette interface côté serveur n’authentifie pas les clients. Ne détruisez pas l’objet d’attente d’une opération démarrée avant son achèvement.

## Exemple

Ici, `connection` a déjà été acceptée par `provider`. Après une préparation réussie, elle a été déplacée ; en cas d’échec, elle reste à l’appelant. Le fragment nécessite `<utility>` pour `std::move`.

```cpp
auto pending = vix::http::https_handshake(
    provider, std::move(connection), server_config);
```

## Code source

- [Déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp#L51): déclaration publique.
- [Implémentation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): préparation et achèvement des opérations.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Modèle protocolaire HTTP](/docs/domains/http/protocol-model/)
- [HTTPS et sécurité](/docs/domains/http/https-and-security/)
- [Domaine Network](/docs/domains/network/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
