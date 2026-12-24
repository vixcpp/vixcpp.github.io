## Interopérabilité et prise en charge des plateformes {#interoperability-and-platform}

Vix sérialise HTTP/1.1 sur un flux TCP ordinaire. Sous Linux x86-64, des échanges locaux de longueur fixe ont réussi entre un serveur Vix et `curl --http1.1`, ainsi qu’entre un client Vix et un pair HTTP/1.1 indépendant. La variante HTTPS a également réalisé des échanges locaux authentifiés avec un pair TLS indépendant. Ces observations établissent l’interopérabilité des échanges exercés, et non celle de chaque méthode, champ, intermédiaire ou plateforme.

L’analyseur public accepte certains messages HTTP/1.0, mais les fonctions d’écriture publiques et les sessions persistantes utilisent HTTP/1.1. La délimitation HTTP/2 et HTTP/3, le multiplexage et QUIC ne sont pas pris en charge. L’intégration HTTPS distincte dépend du composant TLS pris en charge et de son fournisseur OpenSSL ; la construction HTTP seule ne lie pas TLS. Les manifestes natifs sélectionnent `HTTP` pour le protocole en clair ou `HTTPS` pour la composition TLS. Les utilisateurs CMake externes emploient les identifiants de composants conservés `HTTPExperimental` et `HTTPSTLSExperimental` lorsque ces paquets sont installés.

La configuration de compilation source autorise le composant HTTP sous Linux, macOS et Windows lorsque Network est disponible. Seul Linux x86-64 a été exécuté pour cette révision documentaire. La disponibilité du code source et les branches de compilation n’établissent pas un comportement à l’exécution, des magasins de confiance, une planification réseau ou une qualification de sécurité équivalents ailleurs. Android et WASI sont exclus par la configuration actuelle de compilation HTTP. Consultez le [contrat de plateforme Network](/docs/domains/network/#platform-support) et la [prise en charge des fournisseurs TLS](/docs/domains/tls/#provider-and-platform) pour leurs limites respectives.

Un objet message HTTP est une donnée C++ portable, mais sa communication dépend de l’implémentation réelle de Network sur la plateforme. HTTP en clair n’est pas chiffré. Après déploiement, un programme HTTPS doit disposer des bibliothèques OpenSSL d’exécution appropriées et d’une configuration de confiance ; l’application devrait les tester dans son environnement cible.

### Code source {#interoperability-and-platform--source-code}

- [Configuration de compilation HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/CMakeLists.txt) sélectionne les cibles prises en charge et les dépendances des composants.
- [Déclarations publiques HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): interfaces des messages, sessions, opérations et erreurs.
- [Déclarations HTTPS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): interfaces de composition HTTP et TLS.
- [Analyseur et sérialiseur HTTP/1](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp): syntaxe sur le réseau, délimitation et validation.
- [API HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): opérations ponctuelles et copies des messages.
- [Sessions persistantes](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): échanges séquentiels et traitement en flux.
- [API HTTPS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): composition avec un transport authentifié.

### Documentation associée {#interoperability-and-platform--related-documentation}

- [Présentation de HTTP](/docs/domains/http/)
- [Référence API de HTTP](/docs/reference/http/)
- [Délimitation et limites HTTP](/docs/domains/http/#framing-and-limits)
- [Domaine Network](/docs/domains/network/)
- [Modèle de sécurité TLS](/docs/domains/tls/#security-model)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)

### Spécifications et références externes {#interoperability-and-platform--specifications-and-external-references}

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/): sémantique des méthodes, statuts et champs.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): délimitation sur le réseau et comportement des connexions.
- [Mise en cache HTTP, RFC 9111](https://www.rfc-editor.org/info/rfc9111/): sémantique de la mise en cache ; Vix ne possède pas de moteur de cache.
- [Syntaxe des URI, RFC 3986](https://www.rfc-editor.org/info/rfc3986/): principes relatifs à la cible de requête.
