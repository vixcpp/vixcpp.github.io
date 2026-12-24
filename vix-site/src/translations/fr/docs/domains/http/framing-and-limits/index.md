## Délimitation et limites de ressources {#framing-and-limits}

La délimitation HTTP/1.1 sépare les messages transportés sur un flux d’octets. L’analyseur accepte les longueurs fixes, le codage de transfert par fragments et, si l’opération le permet, les corps de réponse délimités par une fermeture propre du transport. Le client HTTPS exige une délimitation explicite des réponses et rejette un corps délimité par la fermeture. Une requête sans longueur ni codage de transfert n’a pas de corps. Une réponse à HEAD, ainsi que les réponses de statut 1xx, 204 ou 304, ne transmettent pas de corps. L’analyseur privé reconnaît la transition vers un tunnel `CONNECT`, mais l’échange public rejette un tunnel réussi ; la mise à niveau `101` n’est pas non plus prise en charge.

L’analyseur accepte des valeurs `Content-Length` identiques, séparées par des virgules ou répétées, après validation décimale. Des valeurs divergentes échouent. Il rejette la combinaison de `Content-Length` et `Transfer-Encoding`, les codages de transfert non pris en charge, une syntaxe de fragments incorrecte, les champs d’en-tête de fin interdits et les frontières de message ambiguës. Un `Transfer-Encoding` HTTP/1.0 entrant est rejeté. Les en-têtes de fin ne peuvent pas remplacer les métadonnées de délimitation, d’autorité, d’autorisation ou de représentation. Un échec d’analyse met fin à la session concernée au lieu de traiter les octets restants comme une nouvelle requête. Ce contrat est essentiel lors de la réutilisation d’une connexion : une frontière invalide ne doit pas devenir silencieusement un autre message.

| Champ de [`Limits`](/docs/reference/http/types/limits/) | Valeur par défaut | Périmètre |
| --- | ---: | --- |
| `request_body_bytes` | 65 536 | Corps de requête décodé ; le mode ponctuel avec tampon possède aussi un plafond fixe de 64 Kio. |
| `response_body_bytes` | 65 536 | Corps de réponse décodé ; le mode ponctuel avec tampon possède aussi un plafond fixe de 64 Kio. |
| `start_line_bytes` | 8 192 | Une ligne initiale. |
| `header_bytes` / `header_fields` | 32 768 / 100 | Taille et nombre des champs de la section d’en-tête. |
| `trailer_bytes` / `trailer_fields` | 8 192 / 32 | Taille et nombre des champs de la section d’en-tête de fin. |
| `total_decoded_message_bytes` | 131 072 | Syntaxe analysée plus contenu décodé d’un message. |
| `serialized_message_bytes` | 131 072 | Un message sérialisé ; la sortie ponctuelle possède aussi un plafond fixe de 128 Kio. |

Ces budgets ne constituent pas un plafond unique d’allocation à l’échelle du processus. L’analyseur possède également des limites internes pour les lignes de fragments, les métadonnées et le stockage intermédiaire. Une limite publique plus basse réduit l’acceptation ; augmenter une limite de corps ou de taille sur le réseau n’augmente pas le plafond fixe du mode ponctuel avec tampon. Le traitement en flux peut consommer les données du corps progressivement, sous réserve des totaux configurés et de sa limite de 16 Kio par appel. Une `Request` ou `Response` complète mise en tampon consomme toujours de la mémoire pour son corps en plus du stockage de l’analyseur et du transport. Les sessions concurrentes multiplient la consommation des ressources.

Fixez les limites avant de préparer une opération. Ce fragment réduit la taille permise du corps de requête tout en conservant les autres valeurs par défaut. `ExchangeOptions` est copié dans l’échange client préparé ; une modification ultérieure de `options` ne change donc pas le budget de cette opération.

```cpp
vix::http::ExchangeOptions options{};
options.limits.request_body_bytes = 8 * 1024;

auto prepared = vix::http::exchange(provider, endpoint, request, options);
if (!prepared)
{
    // Inspect prepared.error(); validation may reject the request here.
}
```

La limite de 8 Kio s’applique au contenu décodé de la requête, non au message entier sur le réseau ou à toute la mémoire du processus. Un corps sortant déjà supérieur à cette limite est rejeté à la préparation ; un corps entrant est vérifié au fil de l’analyse. Utilisez l’erreur retournée et mettez fin à un échange invalide au lieu de déduire une frontière sûre des octets restants sur le transport.

La sérialisation ponctuelle sortante génère `Content-Length` et `Connection: close`, valide l’en-tête entier et la taille du corps avant de retourner l’opération, et rejette les champs invalides sans envoyer d’octets. L’appel persistant `begin_response()` utilise `Content-Length` si la longueur du corps est fournie, sinon une délimitation par fragments, sauf si les règles liées au statut ou à HEAD imposent l’absence de corps. Si un flux à longueur fixe déclarée se termine trop tôt, `finish_response()` échoue et met fin à la session. Une écriture qui dépasserait la longueur déclarée ou le budget configuré du corps échoue ; une réponse déjà partiellement envoyée ne peut pas être remplacée par un nouveau statut.

### Code source {#framing-and-limits--source-code}

- [Déclarations publiques HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): interfaces des messages, sessions, opérations et erreurs.
- [Déclarations HTTPS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): interfaces de composition HTTP et TLS.
- [Analyseur et sérialiseur HTTP/1](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp): syntaxe sur le réseau, délimitation et validation.
- [API HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): opérations ponctuelles et copies des messages.
- [Sessions persistantes](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): échanges séquentiels et traitement en flux.
- [API HTTPS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): composition avec un transport authentifié.

### Documentation associée {#framing-and-limits--related-documentation}

- [Présentation de HTTP](/docs/domains/http/)
- [Référence API de HTTP](/docs/reference/http/)
- [Délimitation et limites HTTP](/docs/domains/http/#framing-and-limits)
- [Domaine Network](/docs/domains/network/)
- [Modèle de sécurité TLS](/docs/domains/tls/#security-model)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)

### Spécifications et références externes {#framing-and-limits--specifications-and-external-references}

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/): sémantique des méthodes, statuts et champs.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): délimitation sur le réseau et comportement des connexions.
- [Mise en cache HTTP, RFC 9111](https://www.rfc-editor.org/info/rfc9111/): sémantique de la mise en cache ; Vix ne possède pas de moteur de cache.
- [Syntaxe des URI, RFC 3986](https://www.rfc-editor.org/info/rfc3986/): principes relatifs à la cible de requête.
