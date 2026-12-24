## Sessions et exécution {#sessions-and-execution}

Le client `exchange(provider, endpoint, request, options)` valide et copie la requête de manière synchrone, puis retourne une `network::Operation<Response>` différée. Son démarrage avec `network::run` ou `co_await` provoque la connexion TCP, la transmission du message, l’analyse de la réponse et la libération du transport. L’opération ne réussit que lorsqu’elle possède une réponse finale complète et prise en charge. La `Response` retournée possède ses champs et son corps. Un statut autre que 2xx ne transforme pas une réponse HTTP complète en achèvement échoué.

Après avoir configuré une requête avec un champ `Host` HTTP/1.1 valide, un appelant synchrone peut mener un échange par son fournisseur Network. Ce fragment suppose l’existence de `provider`, `endpoint` et `request` :

```cpp
auto prepared = vix::http::exchange(provider, endpoint, request);
if (!prepared)
{
    // Handle preparation failure; no exchange operation was returned.
    return;
}

auto observed = vix::network::run(provider, prepared.take());
if (!observed)
{
    // The operation runner could not complete its work.
    return;
}

if (observed.value().status() == vix::CompletionStatus::Success)
{
    const auto status = observed.value().value().status_code;
    // Interpret this HTTP status under the application's protocol policy.
}
```

Les autres états terminaux sont l’échec et l’annulation. L’appelant doit les examiner avant d’accéder à une erreur ou à une réponse. Une préparation réussie n’implique ni connexion réussie, ni transmission réussie, ni réponse du pair.

Côté serveur, l’application crée une socket d’écoute Network. `accept()` retourne une opération d’admission différée ; un achèvement réussi produit une [`ServerSession`](/docs/reference/http/types/serversession/) propriétaire d’une connexion TCP acceptée. Sa séquence valide est :

```text
listener -> accept Success -> session
session -> receive_request Success -> application constructs Response
session -> send_response Success -> terminal one-exchange session
```

`send_response()` avant une réception réussie retourne `invalid_session_state`. Une réception ne peut démarrer qu’une fois, tout comme une réponse. La préparation peut échouer avant qu’une opération existe ; une opération retournée puis démarrée peut encore échouer ou être annulée. Une requête mal formée ou incomplète, une annulation, un échec du fournisseur ou une erreur de transport met fin à la session. Fermer la socket d’écoute arrête les admissions futures, mais ne termine pas à elle seule une session déjà acceptée.

Les appels ponctuels `exchange()` et `accept()` utilisent une échéance absolue d’au plus 30 secondes à partir de la préparation, raccourcie par toute échéance antérieure de l’appelant. Les opérations de réception et de réponse d’une session serveur héritent de l’échéance de la session acceptée. C’est une borne de durée de vie de l’opération, non une garantie qu’un pair arbitraire produira une réponse valide. Le fournisseur Network fait progresser les entrées et sorties enfants ; un fournisseur coopératif doit progresser sur le thread de son propriétaire. Le Domaine HTTP ne possède ni pool de travailleurs ni réacteur distinct. Une opération différée ne progresse pas simplement parce que son objet C++ existe.

Pour répéter des requêtes sur une connexion, utilisez le modèle distinct de [`PersistentServerSession`](/docs/reference/http/types/persistentserversession/). Il est séquentiel, non multiplexé, et possède sa propre politique d’échéance par opération. L’API client de commodité publique est ponctuelle ; elle n’expose pas de pool client persistant.

### Code source {#sessions-and-execution--source-code}

- [Déclarations publiques HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): interfaces des messages, sessions, opérations et erreurs.
- [Déclarations HTTPS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): interfaces de composition HTTP et TLS.
- [Analyseur et sérialiseur HTTP/1](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp): syntaxe sur le réseau, délimitation et validation.
- [API HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): opérations ponctuelles et copies des messages.
- [Sessions persistantes](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): échanges séquentiels et traitement en flux.
- [API HTTPS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): composition avec un transport authentifié.

### Documentation associée {#sessions-and-execution--related-documentation}

- [Présentation de HTTP](/docs/domains/http/)
- [Référence API de HTTP](/docs/reference/http/)
- [Délimitation et limites HTTP](/docs/domains/http/#framing-and-limits)
- [Domaine Network](/docs/domains/network/)
- [Modèle de sécurité TLS](/docs/domains/tls/#security-model)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)

### Spécifications et références externes {#sessions-and-execution--specifications-and-external-references}

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/): sémantique des méthodes, statuts et champs.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): délimitation sur le réseau et comportement des connexions.
- [Mise en cache HTTP, RFC 9111](https://www.rfc-editor.org/info/rfc9111/): sémantique de la mise en cache ; Vix ne possède pas de moteur de cache.
- [Syntaxe des URI, RFC 3986](https://www.rfc-editor.org/info/rfc3986/): principes relatifs à la cible de requête.
