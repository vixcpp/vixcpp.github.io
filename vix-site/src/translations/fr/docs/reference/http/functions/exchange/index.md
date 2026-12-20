# vix::http::exchange

**En-tête :** `<vix/http/Http.hpp>` · **Espace de noms :** `vix::http`

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<Response>> exchange(
    vix::network::Provider &, const vix::network::Endpoint &,
    const Request &, ExchangeOptions = {});
```

## Paramètres et résultat

`provider` fait progresser l’opération ; `endpoint` est la destination TCP numérique et ne génère pas le champ HTTP `Host`. `request` doit être un message HTTP/1.1 pris en charge. La préparation valide et sérialise une copie de la requête, retournant une erreur avant toute tentative de connexion si elle est invalide ou trop volumineuse. Attendre l’opération retournée établit la connexion, transmet une requête, analyse une réponse finale complète et libère le transport. L’échéance effective est la plus proche de l’échéance de l’appelant et de 30 secondes après la préparation. Une réponse 4xx ou 5xx valide est une opération HTTP réussie qui porte ce statut.

## Propriété et durée de vie

L’opération possède la copie de la requête ; l’appelant peut donc modifier ou détruire l’original après une préparation réussie. Gardez le fournisseur disponible jusqu’à l’achèvement. Un échange interrompu peut avoir transmis une partie ou la totalité des octets de la requête ; l’absence de réponse n’établit pas l’absence d’action du pair. Ne réessayez pas une requête avec effets du seul fait que l’opération a échoué. L’objet d’attente d’une opération démarrée doit vivre jusqu’à son achèvement.

## Exemple

Ici, `endpoint` est un point de terminaison Network déjà construit. La préparation copie `request` ; attendre `prepared.take()` démarre l’échange après avoir vérifié que `prepared` contient une opération.

```cpp
vix::http::Request request;
request.headers.push_back({"Host", "peer.example"});
auto prepared = vix::http::exchange(provider, endpoint, request);
```

## Code source

- [Déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L194): déclaration publique.
- [Implémentation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): préparation et achèvement des opérations.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Modèle protocolaire HTTP](/docs/domains/http/protocol-model/)
- [Sessions et exécution](/docs/domains/http/sessions-and-execution/)
- [Domaine Network](/docs/domains/network/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
