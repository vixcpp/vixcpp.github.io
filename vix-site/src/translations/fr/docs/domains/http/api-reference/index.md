# Référence API de HTTP

La [référence API de HTTP](/docs/reference/http/) répertorie les déclarations publiques explicites installées dans `<vix/http/Http.hpp>` et `<vix/http/Https.hpp>`. Elle couvre les messages propriétaires de leurs données et leurs limites, les opérations ponctuelles, les sessions persistantes séquentielles, la composition HTTPS et les cinq identités d’erreur publiques à l’exécution. Chaque page de type présente ses champs et opérations avec des ancres de membre stables.

L’analyseur et le sérialiseur HTTP/1.1 sont des composants d’implémentation ; on y accède par les opérations d’échange et de session, et non par des fonctions d’analyse publiques appelables. Une classification d’erreur interne peut néanmoins figurer dans une `Error` retournée. Les chapitres conceptuels expliquent le comportement du protocole, la propriété et les conditions d’échec qu’une signature seule ne permet pas de déduire.

- [Types](/docs/reference/http/types/)
- [Fonctions](/docs/reference/http/functions/)
- [Identités d’erreur](/docs/reference/http/errors/)

## Code source

- [En-tête public HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): messages, sessions et opérations.
- [En-tête public HTTPS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): composition TLS.
- [API HTTP implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): validation, copies et progression des opérations ponctuelles.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Modèle protocolaire](/docs/domains/http/protocol-model/)
- [Messages et en-têtes](/docs/domains/http/messages-and-headers/)
- [Délimitation et limites](/docs/domains/http/framing-and-limits/)
- [Domaine TLS](/docs/domains/tls/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
