## Achèvement du message, arrêt TLS et fermeture de la connexion {#shutdown-and-closure}

Une réponse HTTP peut être complète avant la fermeture de son transport. Une longueur `Content-Length` fixe, un fragment final ou une règle liée au statut ou à la méthode établit la frontière du message de réponse. La fin du flux TCP est un événement de transport. L’alerte TLS `close_notify` est un événement de fermeture protocolaire authentifié. Ces événements répondent à des questions différentes ; un statut HTTP réussi n’implique pas qu’ils se soient tous produits.

#### Fermeture d’un client HTTPS persistant avec Vix 3.0.1 {#shutdown-and-closure--persistent-https-client-closure-in-vix-3-0-1}

Après une ou plusieurs réponses avec maintien de la connexion, un client Vix 3.0.0 pouvait envoyer une alerte TLS `close_notify` valide et néanmoins observer une fin de flux inattendue pendant l’arrêt. Les réponses pouvaient être complètes malgré l’échec de la fermeture TLS réciproque. Vix 3.0.1 reconnaît la notification authentifiée du pair avant de libérer le transport persistant et tente la séquence bornée d’arrêt réciproque. Par exemple, un client qui reçoit deux réponses complètes puis ferme TLS dans l’ordre peut terminer cet échange. Un message HTTP incomplet échoue toujours ; une simple fin de flux TCP n’est pas une fermeture TLS authentifiée. Consultez [Arrêt TLS et troncature](/docs/domains/tls/#shutdown-and-truncation) et la [référence de session serveur persistante](/docs/reference/http/types/persistentserversession/).

L’échange ponctuel en clair envoie `Connection: close`, lit une réponse complète et libère sa connexion TCP. Il peut analyser une réponse dont le corps est délimité par la fermeture TCP, sous réserve de son budget de corps. Le chemin client HTTPS public exige au contraire une délimitation explicite de la réponse ; il rejette un corps HTTPS délimité par la fermeture. Cela évite de considérer une fin de transport non authentifiée comme frontière du corps. Après une réponse HTTPS délimitée complète, `https_exchange()` tente l’opération d’arrêt TLS. Si le pair a déjà fermé ou réinitialisé le transport pendant cet arrêt, l’implémentation peut quand même retourner la réponse HTTP complète et validée. **Ne déduisez pas de cette réussite HTTP que la fermeture TLS réciproque a été authentifiée.** Un échec avant l’achèvement de la réponse délimitée reste un échange échoué.

Une `HttpsServerSession::send_response()` limitée à une requête transmet la réponse délimitée, envoie et vide sa propre alerte TLS `close_notify`, puis met fin à la session sans attendre indéfiniment une alerte réciproque du client. Sa réussite signifie que la réponse locale et la politique d’arrêt se sont achevées ; elle ne prouve pas que le client a lu ou traité la réponse. Une session HTTPS persistante en cours de fermeture utilise l’opération de fin TLS de son transport, soumise au contrat d’arrêt bidirectionnel plus fort du canal TLS. Un `close()` abrupt ne promet aucune alerte TLS.

| Observation | Conclusion possible |
| --- | --- |
| Réponse HTTP délimitée complète | L’analyseur a accepté le message entier dans ses limites. Cela n’établit ni réussite applicative ni accusé de réception du pair. |
| Réussite d’un client HTTPS ponctuel | La réponse a été délimitée et validée après une négociation authentifiée. La fermeture TLS réciproque peut avoir été absente si le pair a fermé le transport pendant l’arrêt. |
| Réussite de l’envoi d’un serveur HTTPS ponctuel | La transmission locale de la réponse et la politique locale de vidage de l’alerte se sont achevées. Cela ne prouve pas la réception par le pair. |
| Alerte TLS `close_notify` observée | Une alerte de fermeture TLS authentifiée a été reçue. L’achèvement du message applicatif doit toujours être vérifié séparément. |
| Fin du flux TCP pendant un message incomplet | L’échange HTTP est incomplet et échoue ; il ne doit pas être interprété comme une nouvelle requête ou une réponse réussie. |

Cette distinction compte pour les protocoles applicatifs qui exigent un résultat de transaction définitif. Ajoutez un accusé de réception applicatif si nécessaire. Une expiration ou une annulation après l’envoi d’une requête laisse incertain le traitement distant. Mettez fin à une session échouée et suivez le [contrat d’arrêt TLS](/docs/domains/tls/#shutdown-and-truncation) lorsqu’il faut établir explicitement une fermeture authentifiée.

<!-- version-history:persistent-https:start -->
### Historique des versions {#shutdown-and-closure--version-history}

<p class="technical-scroll-hint">Faites défiler horizontalement pour voir toutes les colonnes.</p>
<div class="technical-table-scroll" role="region" aria-label="historique des versions de HTTPS persistant" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">Concerne</th><th scope="col"><a href="/docs/statuses/#behavior-status">Statut</a></th><th scope="col">Comportement observable</th><th scope="col">Limites restantes</th></tr></thead><tbody><tr><td>3.0.0</td><td>HTTPS persistant ; fermeture authentifiée initiée par le client après des réponses avec maintien de la connexion</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Problème connu</span></td><td>Le client pouvait recevoir des réponses HTTP complètes, puis observer une fin de flux inattendue en attendant l’arrêt TLS réciproque, le serveur ayant libéré le transport en premier.</td><td>Le problème concernait la fermeture TLS après les réponses ; il n’implique pas la perte des messages HTTP complets.</td></tr><tr><td>3.0.1</td><td>Chemins de réception HTTPS persistante, dont les requêtes avec tampon et en flux</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Corrigé</span></td><td>La session reconnaît la fermeture authentifiée du pair avant de libérer le transport et tente la séquence bornée d’arrêt TLS réciproque tant que l’état de l’opération reste possédé.</td><td>Les en-têtes ou corps incomplets échouent toujours. Une simple fin de flux TCP n’est pas une fermeture authentifiée ; l’annulation et les échéances peuvent interrompre l’arrêt.</td></tr></tbody></table></div>

Source du comportement décrit ci-dessus : [Vix 3.0.0](https://github.com/vixcpp/vix/blob/53e3ca96b8f89355fa272e1c937568025de93f05/domains/http/src/PersistentSession.cpp) · [Vix 3.0.1](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/http/src/PersistentSession.cpp). Les exemples d’exécution ailleurs sur cette page conservent les versions indiquées.
<!-- version-history:persistent-https:end -->

### Code source {#shutdown-and-closure--source-code}

- [Moteur d’échange HTTPS](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/http/src/PrivateTlsExchange.cpp) : délimitation de la réponse et classification du résultat de l’arrêt.
- [API serveur HTTPS](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/http/src/HttpsApi.cpp) : réponse ponctuelle et politique de vidage de l’alerte.
- [Sessions persistantes](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/http/src/PersistentSession.cpp) : fin du transport lors des réponses persistantes de fermeture.
- [Déclarations publiques HTTPS](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/http/include/vix/http/Https.hpp) : interfaces d’échange et de session.

### Documentation associée {#shutdown-and-closure--related-documentation}

- [Délimitation et limites HTTP](/docs/domains/http/#framing-and-limits)
- [HTTPS et sécurité](/docs/domains/http/#https-and-security)
- [Annulation et échéances](/docs/domains/http/#cancellation-and-deadlines)
- [Arrêt TLS et troncature](/docs/domains/tls/#shutdown-and-truncation)
- [Référence API de HTTP](/docs/reference/http/)

### Spécifications et références externes {#shutdown-and-closure--specifications-and-external-references}

- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/) : délimitation des messages et des connexions.
- [TLS 1.3, RFC 9846](https://www.rfc-editor.org/info/rfc9846/) : modèle des enregistrements et alertes TLS.
