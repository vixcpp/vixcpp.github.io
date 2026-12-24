## Modèle protocolaire HTTP {#protocol-model}

Un échange HTTP comprend une requête suivie d’une réponse. La méthode et la cible de la requête expriment l’intention du client ; le statut de la réponse décrit le traitement effectué par le serveur. La réussite d’un envoi Network n’est qu’un événement de transport. Une réponse correctement analysée avec un statut 404 ou 500 reste une valeur de réponse HTTP, et non un échec de l’opération Vix. L’appelant interprète son statut et son corps selon les besoins de l’application.

Les messages HTTP sont des valeurs structurées ; TCP et TLS transportent des octets sans conserver les frontières entre messages. La délimitation HTTP/1.1 indique au destinataire où se termine un message. L’analyseur Vix reconnaît les lignes initiales des requêtes et réponses HTTP/1.0 et HTTP/1.1, mais la sérialisation publique exige que `Request::version` et `Response::version` valent `HTTP/1.1`, et les sessions persistantes rejettent les requêtes HTTP/1.0 entrantes. Le multiplexage HTTP/2 et HTTP/3 sur QUIC ne sont pas implémentés. La composition HTTPS publique ne propose pas de sélection ALPN.

| Concept du protocole | Représentation et comportement pris en charge |
| --- | --- |
| Méthode | `Request::method` est un jeton validé, y compris pour les méthodes d’extension. Vix n’exécute aucune action applicative associée à GET, POST ou une autre méthode. |
| Cible | `Request::target` est validée sous forme origin, absolute, authority ou asterisk selon le contexte ; ce n’est pas une route et elle n’est pas normalisée en chemin applicatif. |
| Statut | `Response::status_code` accepte les valeurs de 100 à 599 lors de la sérialisation ; une réponse serveur finale doit valoir au moins 200. Les réponses informatives reçues par le client sont consommées dans une limite finie avant la réponse finale. |
| En-tête | `HeaderField` conserve un nom et une valeur. Les noms sont comparés sans tenir compte de la casse pour les règles protocolaires ; la sémantique propre à chaque champ reste à la charge de l’application. |
| Corps | `vector<byte>` dans les messages mis en tampon. Le type de contenu ne déclenche ni analyse, ni décodage, ni décompression, ni traitement JSON. |

Les classes de statuts HTTP décrivent la signification d’une *réponse*, et non le résultat de l’opération Vix qui l’a reçue.

| Plage | Signification protocolaire |
| --- | --- |
| 1xx | Réponse informative avant une réponse finale. |
| 2xx | Le pair signale la réussite de la requête. |
| 3xx | Le pair signale une redirection ou une autre action nécessaire pour terminer la requête. |
| 4xx | Le pair signale un problème lié à la requête du client. |
| 5xx | Le pair signale un problème côté serveur. |

Le client expose une réponse finale complète comme `Response`, même lorsque son statut appartient aux classes 4xx ou 5xx. Il ne suit pas automatiquement une réponse 3xx. L’application doit interpréter ensemble le statut particulier et la méthode ; ces classes ne remplacent pas la définition de chaque statut dans la sémantique HTTP.

GET et HEAD sont définies comme méthodes sûres par la sémantique HTTP ; GET, HEAD, PUT et DELETE possèdent une sémantique idempotente selon la spécification. Il s’agit d’intentions protocolaires, non d’une garantie qu’un serveur arbitraire est sans effets secondaires ou qu’une nouvelle tentative après interruption est sûre. Vix ne réessaie pas automatiquement les requêtes. Une réponse HEAD omet les octets du corps transmis, même si la `Response` serveur conserve une représentation sélectionnée. Les statuts 1xx, 204 et 304 n’ont pas de corps de réponse ; le serveur rejette également un corps 205 non vide. Les transitions d’extension de protocole `101` et de tunnel `CONNECT` réussi ne sont pas prises en charge par le modèle public d’échange.

Le client reçoit une réponse finale complète ou une erreur. Il ne suit pas automatiquement les redirections, n’implémente pas de cache HTTP, ne négocie pas le contenu, ne conserve pas les cookies, n’authentifie pas un champ `Authorization` et n’interprète pas le corps applicatif. Les applications ou d’autres bibliothèques peuvent construire ces fonctions à partir des valeurs protocolaires, sous leurs propres contrats.

### Code source {#protocol-model--source-code}

- [Déclarations publiques HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): interfaces des messages, sessions, opérations et erreurs.
- [Déclarations HTTPS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): interfaces de composition HTTP et TLS.
- [Analyseur et sérialiseur HTTP/1](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp): syntaxe sur le réseau, délimitation et validation.
- [API HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): opérations ponctuelles et copies des messages.
- [Sessions persistantes](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): échanges séquentiels et traitement en flux.
- [API HTTPS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): composition avec un transport authentifié.

### Documentation associée {#protocol-model--related-documentation}

- [Présentation de HTTP](/docs/domains/http/)
- [Référence API de HTTP](/docs/reference/http/)
- [Délimitation et limites HTTP](/docs/domains/http/#framing-and-limits)
- [Domaine Network](/docs/domains/network/)
- [Modèle de sécurité TLS](/docs/domains/tls/#security-model)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)

### Spécifications et références externes {#protocol-model--specifications-and-external-references}

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/): sémantique des méthodes, statuts et champs.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): délimitation sur le réseau et comportement des connexions.
- [Mise en cache HTTP, RFC 9111](https://www.rfc-editor.org/info/rfc9111/): sémantique de la mise en cache ; Vix ne possède pas de moteur de cache.
- [Syntaxe des URI, RFC 3986](https://www.rfc-editor.org/info/rfc3986/): principes relatifs à la cible de requête.
