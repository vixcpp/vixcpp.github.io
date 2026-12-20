# vix::http::invalid_message

**En-tête :** `<vix/http/Http.hpp>` · **Espace de noms :** `vix::http`

```cpp
inline constexpr auto invalid_message = vix::ErrorIdentity::define<"vix.http">(10);
```

La couche HTTP a rejeté des champs ou une délimitation de message invalides ou ambigus, ou une entrée incomplète. Cette identité peut apparaître lors de la préparation d’une requête ou d’une réponse, de l’analyse d’un message reçu ou de la détection d’octets excédentaires dans une session limitée à une requête. Elle décrit un échec protocolaire, non un statut HTTP. Un échec Network ou TLS peut au contraire conserver sa propre identité.

Comparez cette identité à [`vix::Error::identity()`](/docs/reference/standard/types/error/) après avoir vérifié que le résultat contient une erreur.

## Traitement

Un message préparé et rejeté avant l’envoi peut être corrigé puis préparé de nouveau. Une session qui échoue pendant la réception ou la transmission d’un message doit prendre fin ; des octets peuvent déjà avoir traversé la connexion, si bien qu’une nouvelle tentative exige une décision applicative.

## Exemple

Dans ce fragment, `error` est une référence `const vix::Error&` issue d’une opération HTTP échouée.

```cpp
if (error.identity() == vix::http::invalid_message)
{
    // Reject the message or retire the affected session.
}
```

## Code source

- [Déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L20): interface prise en charge.
- [Implémentation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): validation et comportement des opérations.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Modèle protocolaire HTTP](/docs/domains/http/protocol-model/)
- [Sessions et exécution](/docs/domains/http/sessions-and-execution/)
- [Domaine Network](/docs/domains/network/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
