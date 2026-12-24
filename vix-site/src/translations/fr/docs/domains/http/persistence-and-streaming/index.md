## Persistance et traitement en flux {#persistence-and-streaming}

[`accept_persistent()`](/docs/reference/http/functions/accept_persistent/) admet une connexion TCP dans une `PersistentServerSession` séquentielle. `https_handshake_persistent()` crée le même type public de session sur un canal TLS après une connexion TCP acceptée séparément et une négociation côté serveur. Une requête complète précède une réponse ; une nouvelle requête ne peut commencer qu’une fois la réponse terminée. Les octets reçus au-delà du message courant restent en attente pour le suivant. L’implémentation peut donc traiter un pair ayant envoyé les octets d’une requête ultérieure dans la même lecture TCP, sans exécuter ou répondre aux requêtes en parallèle ou dans le désordre.

Le chemin avec tampon est `receive_request()` puis `send_response()`. Le chemin en flux est `receive_request_head()`, des appels répétés à `read_request_body()` jusqu’à `StreamBodyChunk::end`, puis `begin_response()`, des appels répétés à `write_response_body()` et `finish_response()`. Ne démarrez pas la réponse tant que le corps de la requête est incomplet. La lecture en flux emprunte un tampon non vide appartenant à l’appelant jusqu’à l’achèvement terminal et écrit au plus 16 Kio par appel. Son résultat indique le nombre d’octets décodés, si le corps est terminé et les en-têtes de fin terminaux. L’en-tête de réponse en flux ne contient ni corps ni en-têtes de fin. `begin_response()` choisit une longueur fixe lorsqu’elle est fournie, sinon une délimitation par fragments ; `write_response_body()` copie de 1 à 16 384 octets dans son opération avant de retourner. `finish_response()` écrit la délimitation finale et vérifie que la longueur déclarée a bien été atteinte.

Pour une réponse dont le corps connu comporte deux octets, l’application peut choisir une délimitation à longueur fixe. La `response` ci-dessous contient un statut et des en-têtes ; le corps est fourni lors des appels suivants. La réussite de la préparation de `begin_response()` n’est que la première étape : il faut ensuite exécuter cette opération, écrire exactement deux octets et terminer la réponse.

```cpp
vix::http::Response response{};
auto prepared = session.begin_response(response, std::uint64_t{2});
if (!prepared)
{
    // The session may be in the wrong phase or the head may be invalid.
}
```

La séquence complète des opérations figure dans l’[exemple de traitement en flux](/docs/domains/http/#streaming-example). Fournir `std::nullopt` choisit au contraire la délimitation par fragments lorsque la longueur du corps est inconnue à la préparation de l’en-tête. Ce choix est un contrat de délimitation, pas une promesse qu’une réponse partiellement envoyée peut être recommencée.

```text
ready -> receive head -> read body ... end -> response ready
response ready -> begin head -> write body ... -> finish
finish + keep alive -> ready
finish + close policy or failure -> closed
```

La politique de maintien de connexion HTTP/1.1 par défaut ne s’applique qu’à cette session serveur persistante. Une requête `Connection: close` ou l’option `close_after_response` de l’appelant met fin à la réutilisation. `ready_for_request()` indique la phase locale, pas la disponibilité du pair distant. Il n’existe pas de session client persistante publique, de pool de connexions, d’extension de protocole, de tunnel ni de multiplexage concurrent. Les requêtes `Expect` sont rejetées par la réception persistante au lieu de déclencher automatiquement `100 Continue`.

Chaque opération persistante de réception, d’envoi et de traitement en flux reçoit une échéance par défaut finie de 30 secondes, plafonnée par toute échéance antérieure de l’appelant. L’échéance d’inactivité facultative s’applique uniquement jusqu’au premier octet de la *prochaine* requête ; elle ne remplace pas l’échéance de l’opération complète. Une opération échouée ou annulée met fin à la session. Les corps de requête mis en tampon restent soumis au plafond fixe de 64 Kio ; le traitement en flux change la manière dont l’application consomme les données, sans supprimer les budgets totaux configurés.

### Code source {#persistence-and-streaming--source-code}

- [Déclarations publiques HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): interfaces des messages, sessions, opérations et erreurs.
- [Déclarations HTTPS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): interfaces de composition HTTP et TLS.
- [Analyseur et sérialiseur HTTP/1](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp): syntaxe sur le réseau, délimitation et validation.
- [API HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): opérations ponctuelles et copies des messages.
- [Sessions persistantes](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): échanges séquentiels et traitement en flux.
- [API HTTPS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): composition avec un transport authentifié.

### Documentation associée {#persistence-and-streaming--related-documentation}

- [Présentation de HTTP](/docs/domains/http/)
- [Référence API de HTTP](/docs/reference/http/)
- [Délimitation et limites HTTP](/docs/domains/http/#framing-and-limits)
- [Domaine Network](/docs/domains/network/)
- [Modèle de sécurité TLS](/docs/domains/tls/#security-model)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)

### Spécifications et références externes {#persistence-and-streaming--specifications-and-external-references}

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/): sémantique des méthodes, statuts et champs.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): délimitation sur le réseau et comportement des connexions.
- [Mise en cache HTTP, RFC 9111](https://www.rfc-editor.org/info/rfc9111/): sémantique de la mise en cache ; Vix ne possède pas de moteur de cache.
- [Syntaxe des URI, RFC 3986](https://www.rfc-editor.org/info/rfc3986/): principes relatifs à la cible de requête.
