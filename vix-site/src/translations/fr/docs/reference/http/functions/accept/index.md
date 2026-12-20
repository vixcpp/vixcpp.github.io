# vix::http::accept

**En-tête :** `<vix/http/Http.hpp>` · **Espace de noms :** `vix::http`

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<ServerSession>> accept(
    vix::network::Provider &, vix::network::TcpListener &, ServerOptions = {});
```

## Paramètres et résultat

`provider` doit posséder `listener`. `options.operation` configure l’annulation et l’échéance ; `options.limits` est copié dans la session produite. La préparation crée une opération sans accepter de connexion. Attendre l’opération démarre une acceptation TCP. Une réussite transfère le transport accepté dans une [`ServerSession`](/docs/reference/http/types/serversession/) destinée à une requête et une réponse. L’échéance effective de l’admission est la plus proche de l’échéance de l’appelant et de 30 secondes après la préparation. Fermer ensuite la socket d’écoute ne ferme pas une session déjà acceptée.

## Propriété et durée de vie

L’appelant doit conserver `listener` et le fournisseur disponibles pendant l’admission. Une session acceptée possède son transport ; ses opérations de réception et d’envoi ont leurs propres règles d’achèvement et de nettoyage. Une annulation ou l’expiration de l’admission ne crée pas de session. Ne détruisez pas l’objet d’attente d’une opération démarrée tant que celle-ci est inachevée.

## Exemple

Ici, `provider` possède `listener`. `admission` est encore une opération différée ; il faut l’attendre pour accepter une connexion.

```cpp
vix::http::ServerOptions options;
options.limits.request_body_bytes = 4096;
auto admission = vix::http::accept(provider, listener, options);
```

## Code source

- [Déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L202): déclaration publique.
- [Implémentation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): préparation et achèvement des opérations.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Modèle protocolaire HTTP](/docs/domains/http/protocol-model/)
- [Sessions et exécution](/docs/domains/http/sessions-and-execution/)
- [Domaine Network](/docs/domains/network/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
