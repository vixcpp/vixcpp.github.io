# vix::http::ServerSession

**En-tête :** `<vix/http/Http.hpp>` · **Espace de noms :** `vix::http`

Session TCP limitée à une requête et une réponse, uniquement déplaçable. Elle possède son transport accepté et y met fin après une réponse terminale ou un échec.

## Déclaration et membres publics

Extrait de l’interface publique ; l’état privé de la session est omis.

```cpp
class ServerSession final
{
public:
    ServerSession(ServerSession &&) noexcept;
    ServerSession &operator=(ServerSession &&) noexcept;
    ServerSession(const ServerSession &) = delete;
    ServerSession &operator=(const ServerSession &) = delete;
    ~ServerSession();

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
| [`Destructeur`](#destructor) | Appelle `close` ; libère les ressources sans promettre l’achèvement applicatif. |
| [`receive_request()`](#receive-request) | Peut être démarrée une seule fois. L’échec ou l’annulation met fin à la session. |
| [`send_response()`](#send-response) | Nécessite une requête reçue avec succès. Copie la réponse avant de retourner l’opération différée. |
| [`close()`](#close) | Met fin à la session et au transport ; ne termine pas un échange inachevé. |

### Constructeur de déplacement

```cpp
ServerSession(ServerSession &&) noexcept;
```

Transfère le handle ; coordonnez les appelants actifs.

### Affectation par déplacement

```cpp
ServerSession &operator=(ServerSession &&) noexcept;
```

Remplace le handle et libère son état précédent ; des opérations actives peuvent encore conserver cet état.

### Constructeur de copie

```cpp
ServerSession(const ServerSession &) = delete;
```

La construction par copie n’est pas disponible.

### Affectation par copie

```cpp
ServerSession &operator=(const ServerSession &) = delete;
```

L’affectation par copie n’est pas disponible.

### Destructeur

```cpp
~ServerSession();
```

Appelle `close` ; libère les ressources sans promettre l’achèvement applicatif.

### Réception de la requête

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<Request>> receive_request(
    vix::network::OperationOptions = {});
```

Peut être démarrée une seule fois. L’échec ou l’annulation met fin à la session.

### Envoi de la réponse

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<void>> send_response(
    const Response &, vix::network::OperationOptions = {});
```

Nécessite une requête reçue avec succès. Copie la réponse avant de retourner l’opération différée.

### Fermeture

```cpp
void close() noexcept;
```

Met fin à la session et au transport ; ne termine pas un échange inachevé.

## Cycle de vie et propriété

La réussite d’[`accept()`](/docs/reference/http/functions/accept/) produit une session propriétaire d’un transport TCP accepté. `receive_request()` prépare une opération différée ; l’attendre marque le démarrage de l’unique tentative de requête. Une réception réussie est nécessaire avant que `send_response()` puisse préparer sa copie de la réponse. L’opération de réponse démarre au plus une fois. Une réception ou un envoi échoué ou annulé met fin à la session. L’échéance effective de la session est héritée de l’admission et peut être raccourcie par l’échéance propre à chaque opération.

Le fournisseur doit rester disponible pour les opérations actives. Le handle public ne peut être que déplacé ; son déplacement ou sa destruction ne doit pas entrer en concurrence avec un autre accès à ce handle. Les opérations démarrées conservent l’état partagé de la session, mais leurs objets d’attente doivent rester vivants jusqu’à l’achèvement terminal. `close()` met fin au transport sans prouver que le pair a traité la réponse. Un `Result` décrit la préparation ; le `Completion` attendu décrit l’exécution.

## Exemple

Étant donné une `ServerSession session` acceptée, la préparation d’une réception retourne un résultat à vérifier avant de faire progresser l’opération :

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

La session permet une requête et une réponse. Consultez [Sessions et exécution](/docs/domains/http/sessions-and-execution/).

## Code source

- [Déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L110): définition publique.
- [Implémentation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): validation et comportement des opérations.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Modèle protocolaire HTTP](/docs/domains/http/protocol-model/)
- [Sessions et exécution](/docs/domains/http/sessions-and-execution/)
- [Domaine Network](/docs/domains/network/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
