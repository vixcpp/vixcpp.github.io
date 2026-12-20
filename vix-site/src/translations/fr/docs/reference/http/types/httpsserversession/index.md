# vix::http::HttpsServerSession

**En-tête :** `<vix/http/Https.hpp>` · **Espace de noms :** `vix::http`

Session serveur uniquement déplaçable, limitée à une requête et une réponse sur un canal TLS négocié. Le serveur présente son certificat ; cette interface publique n’authentifie pas le client.

## Déclaration et membres publics

Extrait de l’interface publique ; l’état privé de la session est omis.

```cpp
class HttpsServerSession final
{
public:
    HttpsServerSession(HttpsServerSession &&) noexcept;
    HttpsServerSession &operator=(HttpsServerSession &&) noexcept;
    HttpsServerSession(const HttpsServerSession &) = delete;
    HttpsServerSession &operator=(const HttpsServerSession &) = delete;
    ~HttpsServerSession();

    [[nodiscard]] vix::Result<vix::network::Operation<Request>> receive_request(
        vix::network::OperationOptions = {});
    [[nodiscard]] vix::Result<vix::network::Operation<void>> send_response(
        const Response &, vix::network::OperationOptions = {});
    void close() noexcept;
};
```

| Membre | Contrat |
| --- | --- |
| [`Constructeur de déplacement`](#move-constructor) | Transfère le handle ; coordonnez les appelants actifs. |
| [`Affectation par déplacement`](#move-assignment) | Remplace le handle et libère son état précédent ; des opérations actives peuvent encore conserver cet état. |
| [`Constructeur de copie`](#copy-constructor) | La construction par copie n’est pas disponible. |
| [`Affectation par copie`](#copy-assignment) | L’affectation par copie n’est pas disponible. |
| [`Destructeur`](#destructor) | Appelle `close` ; la destruction ne remplace pas un arrêt TLS achevé. |
| [`receive_request()`](#receive-request) | Peut démarrer une seule fois après une négociation TLS réussie ; l’échec met fin à la session. |
| [`send_response()`](#send-response) | Nécessite une requête reçue. Copie la réponse et termine la politique de réponse et de fermeture HTTPS. |
| [`close()`](#close) | Met fin abruptement à la session et au transport TLS. |

### Constructeur de déplacement

```cpp
HttpsServerSession(HttpsServerSession &&) noexcept;
```

Transfère le handle ; coordonnez les appelants actifs.

### Affectation par déplacement

```cpp
HttpsServerSession &operator=(HttpsServerSession &&) noexcept;
```

Remplace le handle et libère son état précédent ; des opérations actives peuvent encore conserver cet état.

### Constructeur de copie

```cpp
HttpsServerSession(const HttpsServerSession &) = delete;
```

La construction par copie n’est pas disponible.

### Affectation par copie

```cpp
HttpsServerSession &operator=(const HttpsServerSession &) = delete;
```

L’affectation par copie n’est pas disponible.

### Destructeur

```cpp
~HttpsServerSession();
```

Appelle `close` ; la destruction ne remplace pas un arrêt TLS achevé.

### Réception de la requête

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<Request>> receive_request(
    vix::network::OperationOptions = {});
```

Peut démarrer une seule fois après une négociation TLS réussie ; l’échec met fin à la session.

### Envoi de la réponse

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<void>> send_response(
    const Response &, vix::network::OperationOptions = {});
```

Nécessite une requête reçue. Copie la réponse et termine la politique de réponse et de fermeture HTTPS.

### Fermeture

```cpp
void close() noexcept;
```

Met fin abruptement à la session et au transport TLS.

Pour le rôle serveur limité à une requête, la réussite de `send_response()` comprend l’envoi d’une notification locale de fermeture TLS et son vidage vers le transport. Elle n’attend pas indéfiniment une alerte réciproque du client. Consultez [Achèvement du message et fermeture](/docs/domains/http/shutdown-and-closure/).

## Cycle de vie et propriété

La réussite d’[`https_accept()`](/docs/reference/http/functions/https_accept/) ou d’[`https_handshake()`](/docs/reference/http/functions/https_handshake/) produit cette session après la négociation TLS côté serveur. La session possède le canal TLS et le transport TCP accepté. `receive_request()` prépare une opération de requête différée. Sa réussite est nécessaire avant que `send_response()` puisse copier une réponse. Une opération échouée ou annulée met fin à la session. Les opérations de la session héritent de l’échéance effective de négociation et peuvent être raccourcies par leurs propres échéances.

Le fournisseur doit rester disponible tant que des opérations sont actives. Le handle public ne peut être que déplacé ; coordonnez son déplacement, sa fermeture et sa destruction avec les autres accès à ce handle. Les opérations démarrées conservent l’état partagé, mais leurs objets d’attente doivent vivre jusqu’à l’achèvement. `close()` libère les ressources sans terminer une réponse HTTP inachevée ni prouver une fermeture TLS réciproque. Une opération de réponse réussie envoie une notification locale de fermeture TLS, mais n’établit pas que l’application du pair a traité la réponse.

## Exemple

Avec une `HttpsServerSession session` acceptée, la réception d’une requête suit la réussite de la négociation TLS et la construction de la session :

```cpp
auto prepared = session.receive_request();

if (!prepared)
{
    // Handle preparation failure.
}
else
{
    auto operation = prepared.take();
    // Await the operation before using the request.
}
```

La session permet une requête et une réponse. `close()` libère les ressources sans prouver une notification de fermeture TLS réciproque ; consultez [Arrêt et fermeture](/docs/domains/http/shutdown-and-closure/).

## Code source

- [Déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp#L13): définition publique.
- [Implémentation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): validation et comportement des opérations.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Modèle protocolaire HTTP](/docs/domains/http/protocol-model/)
- [HTTPS et sécurité](/docs/domains/http/https-and-security/)
- [Domaine Network](/docs/domains/network/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
