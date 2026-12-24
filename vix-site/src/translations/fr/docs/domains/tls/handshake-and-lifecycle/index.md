## Négociation et cycle de vie du canal {#handshake-and-lifecycle}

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

### Code source {#handshake-and-lifecycle--source-code}

- [PrivateChannel.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/PrivateChannel.cpp)

### Documentation associée {#handshake-and-lifecycle--related-documentation}

- [Interruption and recovery](/docs/domains/tls/#interruption-and-recovery)

### Spécifications et références externes {#handshake-and-lifecycle--specifications-and-external-references}

- [RFC 9846](https://www.rfc-editor.org/info/rfc9846/)
