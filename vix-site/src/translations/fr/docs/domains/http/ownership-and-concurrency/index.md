## Propriété, durée de vie et utilisation concurrente {#ownership-and-concurrency}

`Request`, `Response`, `HeaderField` et les valeurs reçues d’en-tête ou de fragment en flux possèdent leurs chaînes et vecteurs. Les opérations publiques d’envoi client et serveur valident et copient les messages sortants avant de retourner, de sorte que les modifications ultérieures de l’original sont indépendantes. `PersistentServerSession::write_response_body()` copie jusqu’à 16 Kio avant de retourner. En revanche, `read_request_body()` emprunte la plage modifiable jusqu’à l’achèvement terminal. Conservez ce stockage, évitez d’y accéder simultanément et examinez le nombre d’octets retourné avant de le réutiliser.

Pour une session persistante qui a reçu avec succès l’en-tête d’une requête, le tampon de lecture demeure la propriété de l’appelant pendant l’opération. Le fragment mène une lecture du corps à son état terminal avant d’examiner ou de réutiliser le tampon :

```cpp
std::array<std::byte, 1024> buffer{};
auto prepared = session.read_request_body(buffer);
if (!prepared)
{
    return;
}

auto completed = vix::network::run(provider, prepared.take());
if (!completed || completed.value().status() != vix::CompletionStatus::Success)
{
    return;
}

auto chunk = completed.take().take();
// Only buffer[0] through buffer[chunk.bytes - 1] contain new body bytes.
```

La fonction englobante doit conserver `session`, `provider` et `buffer` pendant tout l’appel. `chunk.end` indique la fin du corps de la requête ; un fragment court non terminal ne l’indique pas. En cas d’échec ou d’annulation, ne déduisez pas des octets déjà observés que la requête est complète.

Les handles de session possèdent exclusivement leur état de transport accepté et ne peuvent être que déplacés. Une opération active conserve également son état interne ; détruire ou déplacer un handle public ne permet pas à l’application de détruire des tampons que l’opération emprunte encore. Le fournisseur Network doit survivre aux sessions actives et aux opérations enfants. `close()` libère les ressources de transport ; il ne fabrique ni une réponse HTTP réussie ni un arrêt TLS authentifié. Pour une session HTTPS, la fermeture peut être abrupte. Observez l’achèvement des opérations avant de détruire les objets dont elles dépendent.

Une session persistante impose un échange requête-réponse séquentiel. Démarrer une seconde réception, envoyer une réponse avant la fin du corps de la requête ou chevaucher les étapes de réponse enfreint son contrat d’état et retourne `invalid_session_state`. L’implémentation synchronise en interne les transitions d’état, mais ne rend pas sûres les modifications simultanées du même message ni le déplacement ou la destruction d’un handle de session public. Des sessions distinctes peuvent progresser indépendamment, sous réserve de leurs ressources communes de fournisseur, mémoire et transport. Protégez l’état appartenant à l’application avec les mécanismes de synchronisation C++ habituels lorsqu’il est utilisé par plusieurs threads.

Les opérations HTTP sont des opérations Network différées. `network::run` les mène à l’achèvement terminal ; les utilisateurs de coroutines doivent respecter la règle de durée de vie de l’attente Network. Une opération retournée ne peut pas être considérée comme terminée parce que sa préparation a réussi. Un `exchange()` ponctuel possède sa connexion pour cette opération. La socket d’écoute serveur reste distincte de la propriété de la session acceptée ; sa fermeture empêche les nouvelles acceptations, sans terminer à elle seule le travail existant.

### Code source {#ownership-and-concurrency--source-code}

- [Déclarations publiques HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): interfaces des messages, sessions, opérations et erreurs.
- [Déclarations HTTPS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): interfaces de composition HTTP et TLS.
- [Analyseur et sérialiseur HTTP/1](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp): syntaxe sur le réseau, délimitation et validation.
- [API HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): opérations ponctuelles et copies des messages.
- [Sessions persistantes](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): échanges séquentiels et traitement en flux.
- [API HTTPS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): composition avec un transport authentifié.

### Documentation associée {#ownership-and-concurrency--related-documentation}

- [Présentation de HTTP](/docs/domains/http/)
- [Référence API de HTTP](/docs/reference/http/)
- [Délimitation et limites HTTP](/docs/domains/http/#framing-and-limits)
- [Domaine Network](/docs/domains/network/)
- [Modèle de sécurité TLS](/docs/domains/tls/#security-model)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)

### Spécifications et références externes {#ownership-and-concurrency--specifications-and-external-references}

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/): sémantique des méthodes, statuts et champs.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): délimitation sur le réseau et comportement des connexions.
- [Mise en cache HTTP, RFC 9111](https://www.rfc-editor.org/info/rfc9111/): sémantique de la mise en cache ; Vix ne possède pas de moteur de cache.
- [Syntaxe des URI, RFC 3986](https://www.rfc-editor.org/info/rfc3986/): principes relatifs à la cible de requête.
