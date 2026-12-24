## Annulation, échéances et échanges interrompus {#cancellation-and-deadlines}

Les opérations HTTP portent des `network::OperationOptions`, comprenant l’annulation Standard et une échéance facultative. Les échanges et admissions ponctuels sont plafonnés à 30 secondes à partir de la préparation ; chaque opération persistante de réception ou d’envoi reçoit un nouveau plafond de 30 secondes. Une échéance antérieure de l’appelant prévaut. HTTPS applique cette borne à la négociation TLS et au travail sur les messages. L’échéance est une limite temporelle observée par les opérations enfants, non une promesse d’ordonnancement en temps réel. Un fournisseur Network coopératif nécessite toujours que son propriétaire le fasse progresser.

L’appelant peut fixer une échéance plus courte à la préparation d’un échange. Ce fragment suppose l’existence de `provider`, `endpoint` et `request` ; créer `prepared` ne démarre pas l’opération. Celle-ci démarre lorsqu’elle est attendue ou transmise à `network::run()`.

```cpp
vix::http::ExchangeOptions options{};
options.operation.deadline = vix::Deadline::after(vix::Duration::seconds(5));

auto prepared = vix::http::exchange(provider, endpoint, request, options);
if (!prepared)
{
    // Inspect prepared.error(); no HTTP operation was returned.
}
```

La valeur de cinq secondes est une politique de l’appelant, pas la valeur par défaut. Une opération démarrée doit rester possédée jusqu’à son achèvement terminal. Libérer son message ou son état de transport simplement parce qu’une annulation a été demandée enfreindrait le contrat de durée de vie de l’opération.

Une annulation peut survenir avant l’envoi, pendant l’envoi, pendant l’analyse ou pendant l’arrêt TLS. Un `CompletionStatus::Cancelled` terminal indique que l’opération locale s’est arrêtée selon son contrat d’annulation. Il ne prouve pas que le pair n’a reçu aucun octet ou n’a exécuté aucune action. Une échéance peut produire une erreur Network `timed_out`. Un échec ou une annulation met fin à une session ponctuelle ou persistante lorsque la frontière du message n’est plus fiable. L’appelant doit attendre l’achèvement terminal avant de récupérer tout tampon de lecture emprunté pour le traitement en flux.

Une `CancellationSource` fournit le jeton à l’opération, tandis que la source reste accessible au composant qui peut demander l’annulation. Appeler `request_cancel()` constitue une demande ; le `Completion` terminal indique si l’annulation a gagné la course contre la réussite ou l’échec. Ni la source ni le jeton ne possèdent la session HTTP.

| Point d’interruption | Ce qui reste incertain |
| --- | --- |
| Avant le démarrage de l’opération | La préparation peut déjà avoir validé et copié la requête ; aucun travail de transport n’a commencé. |
| Pendant la transmission de la requête | Le pair peut avoir reçu un préfixe ou la requête entière. L’API publique ne retourne pas le nombre précis d’octets transmis. |
| Après la transmission complète de la requête, avant la réponse | Le pair peut avoir traité la requête même si aucune réponse n’arrive. |
| Pendant la réception de la réponse | Une réponse partielle n’est pas une `Response` complète ; la session prend fin. |
| Pendant une réponse persistante en flux | Des en-têtes ou des octets du corps peuvent déjà avoir été envoyés ; passer à un autre statut ne peut pas les corriger. |

Vix ne relance ni n’annule automatiquement un échange HTTP. La politique de nouvelle tentative de l’application doit tenir compte de la sémantique de la méthode, des clés d’idempotence ou d’un autre mécanisme applicatif approprié. Même une méthode nominalement idempotente ne prouve pas qu’un pair arbitraire l’a correctement implémentée. Une nouvelle requête peut nécessiter une nouvelle connexion après une interruption ; ne réutilisez pas une session terminée.

### Code source {#cancellation-and-deadlines--source-code}

- [Déclarations publiques HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): interfaces des messages, sessions, opérations et erreurs.
- [Déclarations HTTPS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): interfaces de composition HTTP et TLS.
- [Analyseur et sérialiseur HTTP/1](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp): syntaxe sur le réseau, délimitation et validation.
- [API HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): opérations ponctuelles et copies des messages.
- [Sessions persistantes](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): échanges séquentiels et traitement en flux.
- [API HTTPS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): composition avec un transport authentifié.

### Documentation associée {#cancellation-and-deadlines--related-documentation}

- [Présentation de HTTP](/docs/domains/http/)
- [Référence API de HTTP](/docs/reference/http/)
- [Délimitation et limites HTTP](/docs/domains/http/#framing-and-limits)
- [Domaine Network](/docs/domains/network/)
- [Modèle de sécurité TLS](/docs/domains/tls/#security-model)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)

### Spécifications et références externes {#cancellation-and-deadlines--specifications-and-external-references}

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/): sémantique des méthodes, statuts et champs.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): délimitation sur le réseau et comportement des connexions.
- [Mise en cache HTTP, RFC 9111](https://www.rfc-editor.org/info/rfc9111/): sémantique de la mise en cache ; Vix ne possède pas de moteur de cache.
- [Syntaxe des URI, RFC 3986](https://www.rfc-editor.org/info/rfc3986/): principes relatifs à la cible de requête.
