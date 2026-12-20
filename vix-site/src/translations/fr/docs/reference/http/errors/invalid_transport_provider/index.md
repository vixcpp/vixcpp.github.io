# vix::http::invalid_transport_provider

**En-tête :** `<vix/http/Http.hpp>` · **Espace de noms :** `vix::http`

```cpp
inline constexpr auto invalid_transport_provider = vix::ErrorIdentity::define<"vix.http">(14);
```

La connexion TCP acceptée fournie à `https_handshake()` ou `https_handshake_persistent()` appartient à un fournisseur Network différent de celui transmis à l’opération. L’implémentation vérifie l’identité du fournisseur avant de transférer la propriété de la connexion. Une connexion fermée est signalée avec une identité Network.

Comparez cette identité à [`vix::Error::identity()`](/docs/reference/standard/types/error/) après avoir vérifié que le résultat contient une erreur.

## Traitement

Utilisez le fournisseur propriétaire de la connexion acceptée. Si la préparation retourne cette erreur, l’appelant possède encore la connexion et doit décider de sa fermeture. La négociation TLS n’a pas démarré.

## Exemple

Dans ce fragment, `error` est une référence `const vix::Error&` issue d’une opération HTTP échouée.

```cpp
if (error.identity() == vix::http::invalid_transport_provider)
{
    // Keep ownership of the connection and use its original provider.
}
```

## Code source

- [Déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L24): interface prise en charge.
- [Implémentation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): validation et comportement des opérations.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Modèle protocolaire HTTP](/docs/domains/http/protocol-model/)
- [Sessions et exécution](/docs/domains/http/sessions-and-execution/)
- [Domaine Network](/docs/domains/network/)
- [`https_handshake()`](/docs/reference/http/functions/https_handshake/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
