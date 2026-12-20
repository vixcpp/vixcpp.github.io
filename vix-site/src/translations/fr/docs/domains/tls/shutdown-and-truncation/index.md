# Arrêt authentifié et troncature

L’alerte TLS `close_notify` est authentifiée dans la session établie. La fin du flux TCP n’est qu’un événement du transport. Si un pair ferme TCP sans notification de fermeture TLS valide, la lecture publique signale [`peer_truncated`](/docs/reference/tls/errors/peer_truncated/) plutôt qu’un achèvement normal. Un `close_notify` reçu est signalé par [`peer_closed`](/docs/reference/tls/errors/peer_closed/) et permet un arrêt explicite normal. L’application doit encore décider si son propre échange de messages est achevé ; une alerte ne certifie pas le traitement applicatif.

[`TlsChannel::shutdown()`](/docs/reference/tls/types/tlschannel/#shutdown) démarre un échange bidirectionnel paresseux de `close_notify`. Il envoie l’alerte locale, attend celle du pair, puis libère le transport TCP. La première étape d’arrêt OpenSSL peut simplement signifier que l’alerte locale a été émise ; l’opération publique ne réussit qu’après l’achèvement de toute sa politique. Sans échéance ou annulation effective, elle peut attendre indéfiniment un pair qui ne répond pas. Un échec ou une annulation ferme le canal. Une expiration ou une fin de flux de transport ne peut pas être présentée comme un arrêt authentifié du pair.

[`close()`](/docs/reference/tls/types/tlschannel/#close) abandonne la session : elle demande l’annulation et la libération du transport sans promettre d’alerte de fermeture TLS. La destruction libère l’état possédé, sans pouvoir indiquer si le pair a reçu une alerte. Les opérations enfants déjà démarrées conservent leur état jusqu’à l’achèvement terminal. L’application doit observer ces achèvements et maintenir les tampons empruntés en vie ; libérer un handle C++ n’équivaut pas à terminer le protocole.

```text
clean:      local close_notify <----> peer close_notify -> shutdown Success
truncated:  TCP FIN or reset without peer close_notify -> peer_truncated
abortive:   close() -> no authenticated closure guarantee
```

Une écriture ou une fermeture locale réussie ne prouve pas que l’application du pair a traité toutes les données en clair. Utilisez des accusés de réception applicatifs si l’achèvement importe. La [documentation d’arrêt d’OpenSSL](https://docs.openssl.org/3.5/man3/SSL_shutdown/) explique les phases d’alerte du fournisseur ; l’achèvement public Vix suit le comportement plus précis décrit ci-dessus.

<!-- version-history:tls-http-integration:start -->
## Historique des versions

<p class="technical-scroll-hint">Faites défiler horizontalement pour voir toutes les colonnes.</p>
<div class="technical-table-scroll" role="region" aria-label="historique des versions de l’intégration TLS et HTTP" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">S’applique à</th><th scope="col"><a href="/docs/statuses/#behavior-status">Statut</a></th><th scope="col">Comportement observable</th><th scope="col">Limites restantes</th></tr></thead><tbody><tr><td>3.0.0</td><td>TlsChannel possédé par une session de serveur HTTPS persistante</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Problème connu</span></td><td>Après un close_notify authentifié du client, la libération du transport HTTP pouvait empêcher l’achèvement de l’alerte réciproque ; le client pouvait signaler une fin de flux inattendue.</td><td>Le contrat public de TlsChannel::shutdown() lui-même ne changeait pas.</td></tr><tr><td>3.0.1</td><td>Intégration HTTPS persistante avec TlsChannel</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Corrigé</span></td><td>La session HTTP traite le close_notify du pair avant de libérer son transport TLS et tente un arrêt réciproque.</td><td>TlsChannel::shutdown() exige toujours les deux notifications pour réussir. Une fermeture avec abandon, une fin de flux de transport, une annulation et des messages HTTP incomplets ne deviennent pas des achèvements normaux.</td></tr></tbody></table></div>

Source du comportement ci-dessus : [Vix 3.0.0](https://github.com/vixcpp/vix/blob/53e3ca96b8f89355fa272e1c937568025de93f05/domains/http/src/PersistentSession.cpp) · [Vix 3.0.1](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/http/src/PersistentSession.cpp). Les exemples d’exécution ailleurs sur cette page conservent les versions indiquées.
<!-- version-history:tls-http-integration:end -->

## Code source

Les liens ci-dessous décrivent une version antérieure du code source du canal TLS. L’historique ci-dessus renvoie à la modification de l’intégration HTTP publiée avec Vix 3.0.1.

- [Déclarations de configuration TLS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsConfig.hpp): options client et serveur et handles de contexte.
- [Déclarations du canal TLS](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsChannel.hpp): association au transport et opérations sur les flux sécurisés.
- [Implémentation de la configuration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/TlsConfig.cpp): validation, chargement de la confiance, limites de version et configuration du contexte OpenSSL.
- [Implémentation du canal](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/PrivateChannel.cpp): orchestration de la négociation, des entrées et sorties, de l’annulation et de l’arrêt.
- [Pilote OpenSSL](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/OpenSslDriver.cpp): appels au fournisseur et classification des vérifications.

## Documentation associée

- [Présentation de TLS](/docs/domains/tls/)
- [Référence API de TLS](/docs/reference/tls/)
- [Domaine Network](/docs/domains/network/)
- [Résultats et erreurs de Standard](/docs/standard/results-errors/)
- [Achèvement et annulation de Standard](/docs/standard/completion-cancellation/)
- [Diagnostics](/docs/diagnostics/)

## Spécifications et références externes

- [TLS 1.3, RFC 9846](https://www.rfc-editor.org/info/rfc9846/): spécification actuelle de TLS 1.3 ; elle remplace les RFC 8446 et 5246.
- [Identité du service dans TLS, RFC 9525](https://www.rfc-editor.org/info/rfc9525/): concepts d’identité ; Vix expose une politique DNS/IP plus restreinte.
- [Documentation OpenSSL 3.5](https://docs.openssl.org/3.5/): comportement du fournisseur. Vix n’expose que la configuration décrite ici.
