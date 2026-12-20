# vix::http::https_accept

**En-tête :** `<vix/http/Https.hpp>` · **Espace de noms :** `vix::http`

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<HttpsServerSession>>
https_accept(vix::network::Provider &, vix::network::TcpListener &,
             const vix::tls::TlsServerConfig &, ServerOptions = {});
```

## Paramètres et résultat

`provider` doit posséder `listener`. `tls` fournit la configuration du certificat et de la clé du serveur ; `options` fournit la politique de l’opération et les limites des messages. La préparation copie la configuration dans une opération différée. Attendre celle-ci accepte une connexion TCP et termine la négociation TLS côté serveur avant de retourner une [`HttpsServerSession`](/docs/reference/http/types/httpsserversession/) destinée à une requête. L’échéance effective est la plus proche de l’échéance de l’appelant et de 30 secondes après la préparation. Un échec ou une annulation pendant la négociation met fin au transport accepté.

## Propriété et durée de vie

Gardez la socket d’écoute et le fournisseur disponibles pendant l’acceptation. La session achevée possède le canal TLS et le transport TCP accepté. La négociation serveur présente ses identifiants ; cette interface publique n’authentifie pas les certificats client. L’appelant doit gérer l’admission et les limites de ressources. Ne détruisez pas l’objet d’attente d’une opération démarrée avant son achèvement.

## Exemple

Ici, `server_config` est une configuration TLS serveur valide et `provider` possède `listener`. L’opération retournée doit être attendue avant qu’une session existe.

```cpp
auto admission = vix::http::https_accept(provider, listener, server_config);
```

## Code source

- [Déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp#L57): déclaration publique.
- [Implémentation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): préparation et achèvement des opérations.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Modèle protocolaire HTTP](/docs/domains/http/protocol-model/)
- [HTTPS et sécurité](/docs/domains/http/https-and-security/)
- [Domaine Network](/docs/domains/network/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
