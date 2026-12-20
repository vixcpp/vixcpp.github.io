# vix::http::message_too_large

**En-tête :** `<vix/http/Http.hpp>` · **Espace de noms :** `vix::http`

```cpp
inline constexpr auto message_too_large = vix::ErrorIdentity::define<"vix.http">(11);
```

Un message HTTP a dépassé un budget configuré ou fixe, notamment la taille du corps, celle de la section d’en-tête, la capacité du stockage intermédiaire de l’analyseur ou la taille de la sortie sérialisée. L’identité seule ne précise pas quel budget a été dépassé ; examinez le message d’erreur retourné et les `Limits` applicables.

Comparez cette identité à [`vix::Error::identity()`](/docs/reference/standard/types/error/) après avoir vérifié que le résultat contient une erreur.

## Traitement

Bornez les messages entrants et définissez des limites adaptées à l’application. Une session qui échoue en analysant un message trop volumineux doit prendre fin. Augmenter une limite accroît aussi la consommation potentielle de mémoire et de travail ; cela n’établit pas un plafond de mémoire pour l’application entière.

## Exemple

Dans ce fragment, `error` est une référence `const vix::Error&` issue d’une opération HTTP échouée.

```cpp
if (error.identity() == vix::http::message_too_large)
{
    // Inspect the applicable Limits and reject or retire the message.
}
```

## Code source

- [Déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L21): interface prise en charge.
- [Implémentation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): validation et comportement des opérations.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Modèle protocolaire HTTP](/docs/domains/http/protocol-model/)
- [`Limits`](/docs/reference/http/types/limits/)
- [Sessions et exécution](/docs/domains/http/sessions-and-execution/)
- [Domaine Network](/docs/domains/network/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
