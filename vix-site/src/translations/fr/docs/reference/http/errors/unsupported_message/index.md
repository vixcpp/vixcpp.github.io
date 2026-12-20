# vix::http::unsupported_message

**En-tête :** `<vix/http/Http.hpp>` · **Espace de noms :** `vix::http`

```cpp
inline constexpr auto unsupported_message = vix::ErrorIdentity::define<"vix.http">(13);
```

Un message demande une capacité protocolaire hors de cette API, comme une version HTTP non prise en charge, un tunnel CONNECT ou une mise à niveau de la connexion. La condition exacte dépend de l’opération et figure dans le message d’erreur retourné.

Comparez cette identité à [`vix::Error::identity()`](/docs/reference/standard/types/error/) après avoir vérifié que le résultat contient une erreur.

## Traitement

Choisissez une forme de message prise en charge ou une autre implémentation pour la capacité requise. Une réponse non prise en charge préparée localement peut être corrigée avant l’envoi. Une session persistante ayant reçu une requête non prise en charge doit suivre le traitement terminal des échecs documenté.

## Exemple

Dans ce fragment, `error` est une référence `const vix::Error&` issue d’une opération HTTP échouée.

```cpp
if (error.identity() == vix::http::unsupported_message)
{
    // Use a supported protocol operation; do not reinterpret the message.
}
```

## Code source

- [Déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L23): interface prise en charge.
- [Implémentation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): validation et comportement des opérations.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Modèle protocolaire HTTP](/docs/domains/http/protocol-model/)
- [Sessions et exécution](/docs/domains/http/sessions-and-execution/)
- [Domaine Network](/docs/domains/network/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
