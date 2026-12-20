# vix::http::https_exchange

**En-tête :** `<vix/http/Https.hpp>` · **Espace de noms :** `vix::http`

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<Response>>
https_exchange(vix::network::Provider &, const vix::network::Endpoint &,
               const Request &, const vix::tls::TlsClientConfig &,
               ExchangeOptions = {});
```

## Paramètres et résultat

`provider` fait progresser l’opération ; `endpoint` choisit la destination TCP. `request` doit être un message HTTP/1.1 pris en charge avec son propre champ `Host`. `tls` fournit la confiance et l’identité attendue du pair. La préparation valide et copie la requête ainsi que la configuration TLS. Attendre l’opération retournée établit la connexion, effectue la négociation TLS et l’authentification du serveur, transmet la requête, analyse une réponse finale complète et libère le transport. L’échéance effective est la plus proche de l’échéance de l’appelant et de 30 secondes après la préparation. Un échec TLS ne provoque pas de repli vers le texte en clair. Une réponse 4xx ou 5xx valide reste une opération HTTP réussie.

## Propriété et durée de vie

L’opération possède sa copie de la requête et de la configuration TLS. Gardez le fournisseur disponible jusqu’à l’achèvement. L’authentification doit réussir avant l’envoi des octets HTTP. Une interruption après la transmission laisse le résultat distant incertain ; les décisions de nouvelle tentative relèvent de l’application. L’objet d’attente d’une opération démarrée doit vivre jusqu’à son achèvement.

## Exemple

Ici, `client_config` possède une autorité explicitement approuvée et l’identité attendue du pair. `request` est une `vix::http::Request` modifiable. Le champ HTTP `Host` ne remplace pas la vérification de l’identité TLS.

```cpp
request.headers.push_back({"Host", "peer.example"});
auto prepared = vix::http::https_exchange(
    provider, endpoint, request, client_config);
```

## Code source

- [Déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp#L39): déclaration publique.
- [Implémentation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): préparation et achèvement des opérations.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Modèle protocolaire HTTP](/docs/domains/http/protocol-model/)
- [HTTPS et sécurité](/docs/domains/http/https-and-security/)
- [Domaine Network](/docs/domains/network/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
