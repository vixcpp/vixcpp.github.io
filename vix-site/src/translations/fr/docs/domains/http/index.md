# HTTP

HTTP est le Domaine protocolaire de Vix destiné aux communications HTTP/1.1 bornées. Il représente les requêtes et les réponses sous forme de valeurs C++ propriétaires de leurs données, analyse et sérialise les messages HTTP/1.1, et coordonne les échanges ponctuels ou persistants séquentiels sur Network. La composition HTTPS distincte utilise un canal TLS authentifié. L’application décide de la signification d’une requête et de la réponse à produire ; HTTP ne fournit ni routage, ni intergiciel, ni autorisation applicative.

Une [requête](/docs/reference/http/types/request/) client reste une valeur jusqu’au démarrage d’un [`exchange()`](/docs/reference/http/functions/exchange/). Une [`ServerSession`](/docs/reference/http/types/serversession/) ou [`PersistentServerSession`](/docs/reference/http/types/persistentserversession/) serveur possède une connexion acceptée et impose l’ordre requête puis réponse. L’analyseur et le sérialiseur HTTP sont privés ; leur comportement est accessible par les opérations d’échange et de session. L’appelant examine le `Result` de Standard pendant la préparation et le `Completion` après l’exécution de l’opération.

```text
Request/Response values --validate and snapshot--> HTTP operation
HTTP/1.1 framing   --send/receive-----------> Network TCP
HTTPS composition  --handshake and records---> TLS --owns--> Network TCP
```

## Périmètre pris en charge

| Capacité | Comportement public actuel |
| --- | --- |
| Protocole | Messages sortants et sessions HTTP/1.1. L’analyseur reconnaît certaines entrées HTTP/1.0, sans constituer un mode de communication HTTP/1.0 public complet. HTTP/2 et HTTP/3 ne sont pas pris en charge. |
| Client | Une requête et une réponse complètes par `exchange()` ou `https_exchange()` ; pas de redirections, nouvelles tentatives, cookies ou pool de connexions automatiques. |
| Serveur | `ServerSession` pour une requête, ou échanges HTTP/1.1 séquentiels avec `PersistentServerSession`. L’application doit fournir une socket d’écoute Network. |
| Corps | Valeurs de requête et de réponse mises en tampon, avec un plafond de 64 Kio pour le corps d’une opération ponctuelle ; la lecture des corps de requête et l’écriture des corps de réponse d’un serveur persistant acceptent des fragments bornés. |
| Sécurité | HTTP en clair ne fournit ni confidentialité ni authentification du pair. HTTPS requiert une configuration TLS explicite et la réussite de la vérification du certificat et de l’identité côté client. |

## Comprendre les contrats

- [Premiers pas](/docs/domains/http/#getting-started) exécute un échange complet sur l’interface de bouclage.
- [Exemple de HTTP authentifié](/docs/domains/http/#https-getting-started) exécute le même échange sur TLS avec vérification.
- [Modèle protocolaire](/docs/domains/http/#protocol-model) présente les messages, méthodes, statuts et versions prises en charge.
- [Messages et en-têtes](/docs/domains/http/#messages-and-headers) couvre les données possédées, la validation et les cibles de requête.
- [Délimitation et limites](/docs/domains/http/#framing-and-limits) explique les frontières des messages et les budgets de ressources.
- [Sessions et exécution](/docs/domains/http/#sessions-and-execution) suit le cycle de vie des opérations client et serveur.
- [Persistance et traitement en flux](/docs/domains/http/#persistence-and-streaming) explique la réutilisation séquentielle et les fragments de corps bornés.
- [Exemple de traitement en flux](/docs/domains/http/#streaming-example) construit une réponse à fragments avec une session serveur persistante.
- [HTTPS et sécurité](/docs/domains/http/#https-and-security) distingue le traitement du protocole de l’authentification TLS.
- [Sécurité du protocole](/docs/domains/http/#protocol-security) explique les entrées non fiables et les responsabilités de l’application.
- [Annulation et échéances](/docs/domains/http/#cancellation-and-deadlines) décrit les échanges interrompus et l’incertitude liée aux nouvelles tentatives.
- [Arrêt et fermeture](/docs/domains/http/#shutdown-and-closure) distingue les messages HTTP complets, les alertes TLS et la fin du flux TCP.
- [Propriété et concurrence](/docs/domains/http/#ownership-and-concurrency) définit la durée de vie des valeurs, opérations et transports.
- [Interopérabilité et prise en charge des plateformes](/docs/domains/http/#interoperability-and-platform) indique le périmètre vérifié et l’intégration externe.
- [Erreurs et dépannage](/docs/domains/http/#errors-and-troubleshooting) associe les échecs à leurs couches.
- [Considérations de production](/docs/domains/http/#production-considerations) couvre l’admission, l’observabilité et les limites.
- [Référence API](/docs/reference/http/) répertorie les déclarations publiques explicites.

## Code source

- [Déclarations publiques HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): interfaces des messages, sessions, opérations et erreurs.
- [Déclarations HTTPS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): interfaces de composition HTTP et TLS.
- [Analyseur et sérialiseur HTTP/1](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp): syntaxe sur le réseau, délimitation et validation.
- [API HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): opérations ponctuelles et copies des messages.
- [Sessions persistantes](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): échanges séquentiels et traitement en flux.
- [API HTTPS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): composition avec un transport authentifié.

## Documentation associée

- [Présentation de HTTP](/docs/domains/http/)
- [Référence API de HTTP](/docs/reference/http/)
- [Délimitation et limites HTTP](/docs/domains/http/#framing-and-limits)
- [Domaine Network](/docs/domains/network/)
- [Modèle de sécurité TLS](/docs/domains/tls/#security-model)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Analyse technique des limites entre transport, TLS et HTTP](/engineering/qualification/tls-http/)

## Spécifications et références externes

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/): sémantique des méthodes, statuts et champs.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): délimitation sur le réseau et comportement des connexions.
- [Mise en cache HTTP, RFC 9111](https://www.rfc-editor.org/info/rfc9111/): sémantique de la mise en cache ; Vix ne possède pas de moteur de cache.
- [Syntaxe des URI, RFC 3986](https://www.rfc-editor.org/info/rfc3986/): principes relatifs à la cible de requête.
