## Erreurs et dépannage {#errors-and-troubleshooting}

Une opération HTTP publique peut échouer pendant la préparation ou après son démarrage. La préparation retourne `Result<Operation<...>>` ; en cas d’échec, aucune opération ne peut être exécutée. Une opération démarrée s’achève avec une valeur, une erreur ou une annulation. Examinez `CompletionStatus` avant de lire la valeur ou l’erreur. Certains échecs propagent une identité Network ou TLS au lieu de `vix.http`. Un statut HTTP tel que 404 représente une réponse analysée valide, non une erreur d’opération. Ces valeurs à l’exécution sont distinctes des diagnostics de la Toolchain Vix.

Pour un échange client déjà achevé, examinez l’état terminal avant d’accéder à son contenu. Le `completion` ci-dessous est un `vix::Completion<vix::http::Response>` ; seule la branche de réussite contient une réponse, et seule la branche d’échec contient une erreur.

```cpp
switch (completion.status())
{
case vix::CompletionStatus::Success:
    // completion.value().status_code is the peer's HTTP status.
    break;
case vix::CompletionStatus::Failure:
    // Inspect completion.error().identity() for an operation failure.
    break;
case vix::CompletionStatus::Cancelled:
    // The local operation observed cancellation.
    break;
}
```

| Observation | Couche et cause probable | Action |
| --- | --- | --- |
| [`invalid_message`](/docs/reference/http/errors/invalid_message/) | Champs de requête mal formés, `Host` ou cible invalides, délimitation ambiguë ou message du pair incomplet. | Corriger les champs sortants ou rejeter et terminer la session entrante. Ne pas réinterpréter les octets résiduels comme une nouvelle requête. |
| [`message_too_large`](/docs/reference/http/errors/message_too_large/) | Budget du corps, de l’en-tête, des champs de fin, du contenu décodé ou du message sérialisé dépassé. | Ajuster une limite justifiée ou rejeter le message ; borner séparément les allocations applicatives. |
| [`unsupported_message`](/docs/reference/http/errors/unsupported_message/) | Message HTTP/1.0 sortant, champ d’en-tête de fin ou de connexion non pris en charge, extension, tunnel ou politique `Expect`. | Utiliser la forme HTTP/1.1 prise en charge ou un autre composant protocolaire. |
| [`invalid_session_state`](/docs/reference/http/errors/invalid_session_state/) | Réponse avant requête, opération de session chevauchante ou répétée, corps en flux incomplet. | Respecter la séquence d’état et terminer les sessions échouées. |
| [`invalid_transport_provider`](/docs/reference/http/errors/invalid_transport_provider/) | La connexion acceptée HTTPS appartient à un autre fournisseur. | Utiliser le fournisseur propriétaire de cette connexion TCP. |
| Échec Network | Échec de connexion, acceptation, transfert, fournisseur ou échéance. | Examiner l’identité Network d’origine ; une requête incomplète peut déjà avoir atteint le pair. |
| Échec TLS | Échec de confiance, d’identité, de négociation ou de transport sécurisé. | Conserver l’erreur TLS ; ne pas revenir au texte en clair ni affaiblir la vérification. |

Une connexion peut réussir alors que l’analyse HTTP échoue, car l’accessibilité du transport n’établit pas la compatibilité protocolaire. Une requête peut être transmise sans recevoir de réponse complète si le pair ferme, se bloque ou envoie une délimitation non prise en charge ; l’appelant ne peut pas savoir si elle a été traitée. Une session peut se déclarer localement prête alors que le pair a disparu ; l’opération suivante fait foi. Une fermeture inattendue pendant un corps donne un message incomplet, non un achèvement normal.

L’analyseur et l’échange ponctuel possèdent aussi des classifications `vix.http` internes pour les réponses mal formées, les délimitations de réponse non prises en charge et un nombre excessif de réponses informatives ; ces constantes ne figurent pas dans l’en-tête public. Les appelants doivent conserver l’`Error` retournée et traiter son message et son identité sans supposer que tous les échecs appartiennent aux cinq constantes publiques. Ne transformez jamais un échec d’analyse en statut HTTP fabriqué.

### Code source {#errors-and-troubleshooting--source-code}

- [Déclarations publiques HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): interfaces des messages, sessions, opérations et erreurs.
- [Déclarations HTTPS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): interfaces de composition HTTP et TLS.
- [Analyseur et sérialiseur HTTP/1](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp): syntaxe sur le réseau, délimitation et validation.
- [API HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): opérations ponctuelles et copies des messages.
- [Sessions persistantes](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): échanges séquentiels et traitement en flux.
- [API HTTPS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): composition avec un transport authentifié.

### Documentation associée {#errors-and-troubleshooting--related-documentation}

- [Présentation de HTTP](/docs/domains/http/)
- [Référence API de HTTP](/docs/reference/http/)
- [Délimitation et limites HTTP](/docs/domains/http/#framing-and-limits)
- [Domaine Network](/docs/domains/network/)
- [Modèle de sécurité TLS](/docs/domains/tls/#security-model)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)

### Spécifications et références externes {#errors-and-troubleshooting--specifications-and-external-references}

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/): sémantique des méthodes, statuts et champs.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): délimitation sur le réseau et comportement des connexions.
- [Mise en cache HTTP, RFC 9111](https://www.rfc-editor.org/info/rfc9111/): sémantique de la mise en cache ; Vix ne possède pas de moteur de cache.
- [Syntaxe des URI, RFC 3986](https://www.rfc-editor.org/info/rfc3986/): principes relatifs à la cible de requête.
