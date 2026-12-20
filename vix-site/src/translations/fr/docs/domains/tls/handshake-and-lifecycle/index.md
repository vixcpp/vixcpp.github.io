# Négociation et cycle de vie du canal

Une connexion TCP Network est nécessaire au préalable. `TlsChannel::create_client(std::move(tcp), config)` ou `create_server(...)` en prend la propriété exclusive et crée une session TLS. La création constitue une préparation synchrone, **pas** la preuve que la négociation est achevée. Une opération TCP ordinaire créée auparavant ne permet pas de contourner cette prise de propriété ; l’utilisation directe en clair d’un transport déjà associé au canal est refusée. Le mécanisme privé de bail est un détail d’implémentation, et non une API publique d’extension du transport.

```text
TCP connected -> TLS channel created -> handshake started
                                      -> Success: authenticated client channel
                                      -> Failure/Cancelled: inspect and retire
Success -> send/receive -> close_notify exchange -> transport retired
                       -> abortive close when recovery is unsafe
```

La méthode explicite [`handshake()`](/docs/reference/tls/types/tlschannel/#handshake) retourne une `network::Operation<void>` paresseuse. Démarrez-la avec `co_await` ou `network::run(provider, operation)`, puis vérifiez `CompletionStatus`. Aucune donnée applicative en clair n’est publiée avant sa réussite. Le client doit vérifier la chaîne selon la confiance configurée **et** l’identité attendue. Le serveur utilise son certificat et sa clé configurés ; cette API n’authentifie pas les clients.

Une négociation peut nécessiter une alternance de lectures et d’écritures TCP. Le fournisseur Network fait progresser ces opérations enfants ; TLS ne possède pas de réacteur distinct. Un fournisseur en arrière-plan peut reprendre les continuations sur ses threads de travail. Un fournisseur coopératif doit être fait progresser par son propriétaire, sous réserve des restrictions de `poll()` de Network. La simple création d’un canal ou l’écoulement du temps ne fait pas progresser une négociation coopérative.

L’échec d’une négociation après son entrée dans le moteur TLS invalide et ferme le canal. Une annulation ou une échéance expirée **avant** cette entrée peut permettre une nouvelle tentative, mais l’appelant ne doit pas le déduire d’un échec générique ; aucune méthode publique de consultation d’état n’expose cette phase exacte. Traitez une négociation infructueuse comme inutilisable, sauf si un cas de réessai documenté est établi. Répéter une négociation déjà commencée retourne autrement [`operation_conflict`](/docs/reference/tls/errors/operation_conflict/). `close()` est la voie explicite de libération avec abandon.

## Code source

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
