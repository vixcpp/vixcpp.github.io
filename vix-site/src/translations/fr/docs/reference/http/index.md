# Référence API de HTTP

Cette référence couvre toutes les identités publiques explicites de `<vix/http/Http.hpp>` et `<vix/http/Https.hpp>` à la révision de source examinée `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`. L’analyseur HTTP/1.1, les sérialiseurs, le bail de transport privé et l’état des opérations sont des composants d’implémentation, non des API publiques autonomes.

- [Types](/docs/reference/http/types/)
- [Fonctions](/docs/reference/http/functions/)
- [Identités d’erreur à l’exécution](/docs/reference/http/errors/)

Une valeur de message possède ses champs et son corps. Son opération publique la valide et la copie avant de commencer le travail Network. Consultez [Messages et en-têtes](/docs/domains/http/messages-and-headers/) et [Délimitation et limites](/docs/domains/http/framing-and-limits/) pour le contrat protocolaire.

## Règles générales de C++ et des opérations

Les valeurs de message et d’options contiennent des membres `std::string` et `std::vector` ordinaires ; les copier ou les agrandir peut allouer de la mémoire et lever une exception selon les règles C++ habituelles. Un `Result` retourné signale les échecs vérifiés de la préparation ; une `network::Operation` démarrée signale sa réussite, son échec ou son annulation terminale par un `Completion`. L’API ne promet pas de convertir toute défaillance possible d’allocation C++ ou de rappel utilisateur en `Error` à l’exécution. Seules les opérations explicitement déclarées `noexcept` portent cette garantie au niveau du langage.

Les handles de session ne peuvent être que déplacés. Les opérations démarrées peuvent conserver leur état interne, mais l’appelant doit synchroniser les accès concurrents au même handle public et garder tout tampon de lecture emprunté pour le traitement en flux vivant jusqu’à l’achèvement terminal. Les limites de ressources s’appliquent par message ou par opération, et non à la mémoire totale du processus ou au nombre de sessions. Consultez [Propriété et concurrence](/docs/domains/http/ownership-and-concurrency/) et [Délimitation et limites](/docs/domains/http/framing-and-limits/).

## Code source

- [Déclaration publique](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): interface prise en charge.
- [HttpApi.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): opérations HTTP en clair.
- [Https.hpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): interfaces de composition TLS.
- [HttpsApi.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): opérations HTTPS.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Modèle protocolaire HTTP](/docs/domains/http/protocol-model/)
- [Sessions et exécution](/docs/domains/http/sessions-and-execution/)
- [Domaine Network](/docs/domains/network/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
