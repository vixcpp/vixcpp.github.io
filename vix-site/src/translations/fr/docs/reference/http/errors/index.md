# Identités d’erreur HTTP

Voici les cinq identités d’erreur HTTP publiques déclarées dans `<vix/http/Http.hpp>`. Elles identifient les échecs de la bibliothèque, non les statuts des réponses HTTP ni les diagnostics de la Toolchain Vix. Les échecs Network et TLS peuvent traverser les opérations HTTP en conservant leur identité d’origine.

| Identité | Signification |
| --- | --- |
| [`invalid_message`](/docs/reference/http/errors/invalid_message/) | Message HTTP invalide, ambigu ou incomplet. |
| [`message_too_large`](/docs/reference/http/errors/message_too_large/) | Un message ou une section dépasse une limite applicable. |
| [`invalid_session_state`](/docs/reference/http/errors/invalid_session_state/) | Une opération de session est demandée dans la mauvaise phase. |
| [`unsupported_message`](/docs/reference/http/errors/unsupported_message/) | Le message exige une capacité protocolaire non prise en charge. |
| [`invalid_transport_provider`](/docs/reference/http/errors/invalid_transport_provider/) | Une négociation HTTPS reçoit une connexion appartenant à un autre fournisseur Network. |

Vérifiez qu’un [`vix::Result`](/docs/reference/standard/types/result/) contient une erreur avant d’examiner son identité. L’échec de la préparation peut avoir des conséquences sur la propriété différentes de celles d’un échec après le démarrage de l’opération ; consultez la référence de l’opération concernée.

## Exemple

```cpp
if (!prepared)
{
    const vix::Error &error = prepared.error();

    if (error.identity() == vix::http::invalid_message)
    {
        // Correct the request fields before preparing another exchange.
    }
}
```

Ici, `prepared` est un `vix::Result` retourné par un appel de préparation HTTP. Le fragment illustre la classification ; la page de l’opération concernée établit si la connexion ou la session reste utilisable.

## Code source

- [Déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): interface prise en charge.
- [Implémentation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): validation et comportement des opérations.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Modèle protocolaire HTTP](/docs/domains/http/protocol-model/)
- [Sessions et exécution](/docs/domains/http/sessions-and-execution/)
- [Domaine Network](/docs/domains/network/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
