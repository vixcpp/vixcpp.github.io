## Messages, en-têtes et cibles {#messages-and-headers}

[`Request`](/docs/reference/http/types/request/) et [`Response`](/docs/reference/http/types/response/) possèdent leurs chaînes, vecteurs d’en-têtes, octets du corps et vecteurs d’en-têtes de fin. Ce sont des valeurs C++ ordinaires et modifiables. La construction établit seulement leurs valeurs par défaut ; elle ne valide pas tous les champs. Les opérations client `exchange()` et serveur `send_response()` valident et copient la valeur fournie avant de retourner l’opération différée. L’appelant peut ensuite modifier ou détruire l’original. Les valeurs reçues possèdent leurs données analysées. Les règles ordinaires d’invalidation des vecteurs et chaînes s’appliquent aux références vers leurs membres.

`Request` a pour valeurs par défaut `GET / HTTP/1.1` ; `Response`, `HTTP/1.1 200 OK`. Pour une requête HTTP/1.1 sortante, l’appelant fournit exactement un champ `Host` syntaxiquement valide. Vix ne le déduit pas du point de terminaison Network numérique. La valeur `Host` est une métadonnée protocolaire, non une vérification de l’identité TLS. Le sérialiseur rejette les champs `Content-Length`, `Transfer-Encoding` et `Connection` fournis par l’appelant sur les messages ponctuels, car il génère lui-même la délimitation et le contrôle de connexion. Les en-têtes de fin sortants ne sont pas pris en charge par l’API de requête/réponse mise en tampon ; ceux reçus avec un corps à fragments sont retournés comme champs possédés.

Une requête peut être assemblée sans ouvrir de connexion. Son corps est un vecteur d’octets possédé ; ajouter un champ `Content-Type` décrit ces octets sans les analyser :

```cpp
vix::http::Request request{};
request.method = "POST";
request.target = "/sample";
request.headers.push_back({"Host", "peer.example"});
request.headers.push_back({"Content-Type", "text/plain; charset=utf-8"});
request.body = {std::byte{'O'}, std::byte{'K'}};
```

La requête contient deux octets de corps. `exchange()` valide et copie cette valeur avant de retourner une opération. L’appelant peut ensuite réutiliser la `request` d’origine ; il doit toujours conserver l’opération retournée et ses ressources d’exécution jusqu’à l’achèvement. Une `Request` construite ne prouve pas qu’un octet a été envoyé.

Les noms des champs doivent être des jetons HTTP valides. Les valeurs rejettent les sauts de ligne et les caractères de contrôle interdits ; l’analyseur retire les espaces facultatifs en début et en fin et rejette le repliement obsolète des lignes de requête. Pour compatibilité, il peut déplier un champ de réponse anciennement replié en une seule valeur, sans que cela constitue une décision de confiance applicative. Les champs répétés restent dans le vecteur, mais les champs de délimitation font l’objet d’une validation particulière : plusieurs `Host` sont rejetés, les valeurs `Content-Length` répétées doivent correspondre, et le conflit entre `Content-Length` et `Transfer-Encoding` est rejeté. Pour ces contrôles, la casse des noms d’en-tête est ignorée ; l’API publique ne propose pas d’outils génériques de recherche ou de remplacement dans le vecteur. L’application doit interpréter chaque champ selon sa sémantique HTTP ; tous les champs répétés ne peuvent pas être combinés par des virgules.

La cible n’est ni un analyseur d’URI complet ni une interface de routage. Les chemins de forme origin comme `/sample`, les URI HTTP(S) de forme absolute, `OPTIONS *` et la forme authority pour `CONNECT` sont reconnus syntaxiquement. Les requêtes de forme absolute doivent avoir une autorité cohérente avec `Host` ; la sérialisation rejette les schémas non pris en charge et les informations utilisateur. La syntaxe des échappements percentuels est vérifiée, mais ceux-ci ne sont ni décodés ni normalisés pour l’application. Une requête peut être valide au regard du protocole tout en désignant une ressource que l’application refuse de fournir.

Un corps contient des octets ; le codage du texte et l’interprétation du contenu relèvent de l’application. Le corps entier mis en tampon doit respecter les limites de l’opération et le plafond de l’implémentation ponctuelle. Un champ `Content-Type` ne provoque aucun décodage automatique du contenu. Traitez les en-têtes et corps reçus comme des entrées non fiables, validez leur signification et évitez de journaliser les champs sensibles, tels que les identifiants ou les cookies.

### Code source {#messages-and-headers--source-code}

- [Déclarations publiques HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): interfaces des messages, sessions, opérations et erreurs.
- [Déclarations HTTPS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): interfaces de composition HTTP et TLS.
- [Analyseur et sérialiseur HTTP/1](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp): syntaxe sur le réseau, délimitation et validation.
- [API HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): opérations ponctuelles et copies des messages.
- [Sessions persistantes](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): échanges séquentiels et traitement en flux.
- [API HTTPS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): composition avec un transport authentifié.

### Documentation associée {#messages-and-headers--related-documentation}

- [Présentation de HTTP](/docs/domains/http/)
- [Référence API de HTTP](/docs/reference/http/)
- [Délimitation et limites HTTP](/docs/domains/http/#framing-and-limits)
- [Domaine Network](/docs/domains/network/)
- [Modèle de sécurité TLS](/docs/domains/tls/#security-model)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)

### Spécifications et références externes {#messages-and-headers--specifications-and-external-references}

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/): sémantique des méthodes, statuts et champs.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): délimitation sur le réseau et comportement des connexions.
- [Mise en cache HTTP, RFC 9111](https://www.rfc-editor.org/info/rfc9111/): sémantique de la mise en cache ; Vix ne possède pas de moteur de cache.
- [Syntaxe des URI, RFC 3986](https://www.rfc-editor.org/info/rfc3986/): principes relatifs à la cible de requête.
