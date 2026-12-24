# TLS

Le domaine TLS ajoute une communication authentifiée et chiffrée à un flux TCP Vix [Network](/docs/domains/network/). Il s’agit d’un transport sécurisé généraliste, indépendant de tout protocole applicatif. Network établit la connexion en flux d’octets ; TLS authentifie et protège les données échangées sur cette connexion. L’autorisation applicative, la délimitation des messages, la validation des entrées et la protection des données déchiffrées restent à la charge de l’application.

Une [`TlsClientConfig`](/docs/reference/tls/types/tlsclientconfig/) exige une identité DNS ou IP attendue et une source de confiance. Une [`TlsServerConfig`](/docs/reference/tls/types/tlsserverconfig/) charge une chaîne de certificats et la clé privée correspondante. Un [`TlsChannel`](/docs/reference/tls/types/tlschannel/) prend la propriété exclusive d’une connexion TCP établie. Sa négociation asynchrone explicite `handshake()` doit réussir avant que `send()` ou `receive()` puisse exposer des données applicatives. Aucun réglage public ne permet de désactiver la vérification de la chaîne de certificats ou de l’identité attendue côté client.

TLS est indépendant de HTTP et de Concurrency. Il s’appuie sur [Network](/docs/domains/network/) pour TCP et la progression des opérations, sur le [Standard](/docs/standard/) pour les résultats, l’annulation et les échéances, et sur OpenSSL pour le protocole TLS et la cryptographie. Les en-têtes publics sont `<vix/tls/TlsConfig.hpp>`, `<vix/tls/TlsChannel.hpp>` et `<vix/tls/Errors.hpp>` dans l’espace de noms `vix::tls`.

## Communication et confiance

```text
Application protocol
        |
       TLS
        |
   Network TCP
        |
        OS
```

Le client vérifie la chaîne de certificats au moyen d’OpenSSL et compare l’identité de référence séparément du SNI. Le serveur démontre la possession de sa clé privée configurée pendant la négociation. La configuration serveur publique ne demande ni ne vérifie les certificats client : une négociation réussie côté serveur n’authentifie donc pas le client. TLS 1.2 et 1.3 sont les limites de version exposées ; la négociation dépend également du pair et du fournisseur.

## Types publics

| Type | Rôle |
| --- | --- |
| [`PeerIdentity`](/docs/reference/tls/types/peeridentity/) | Identité DNS ou IP de référence attendue par un client. |
| [`TlsClientOptions`](/docs/reference/tls/types/tlsclientoptions/) et [`TlsClientConfig`](/docs/reference/tls/types/tlsclientconfig/) | Confiance, identité et politique de protocole du client ; configuration validée. |
| [`TlsServerOptions`](/docs/reference/tls/types/tlsserveroptions/) et [`TlsServerConfig`](/docs/reference/tls/types/tlsserverconfig/) | Certificat, clé et politique de protocole du serveur ; configuration validée. |
| [`TlsChannel`](/docs/reference/tls/types/tlschannel/) | Flux sécurisé possédant exclusivement une connexion TCP. |

Créez une configuration, établissez ou acceptez une connexion avec Network, transférez-la à un canal, faites progresser et vérifiez [`handshake()`](/docs/reference/tls/types/tlschannel/#handshake), puis échangez les octets applicatifs. Terminez par [`shutdown()`](/docs/reference/tls/types/tlschannel/#shutdown) pour une fermeture authentifiée lorsque le protocole le demande, ou abandonnez la connexion avec [`close()`](/docs/reference/tls/types/tlschannel/#close). Aucune donnée applicative en clair n’est disponible avant une négociation réussie. Un envoi réussi ne prouve pas le traitement par le pair.

L’API n’expose ni authentification par certificat client, ni ALPN, ni configuration de révocation, ni résolution DNS. L’application doit délimiter ses messages, autoriser ses correspondants, borner connexions et tampons, et protéger les données déchiffrées. Consultez les [garanties et limitations](/docs/domains/tls/guarantees-and-limitations/) avant d’adopter le domaine.

## Parcours des contrats

- [Premiers pas](/docs/domains/tls/getting-started/) construit un échange en boucle locale entre deux processus avec une autorité de certification jetable.
- [Modèle de sécurité](/docs/domains/tls/security-model/) distingue confidentialité, intégrité, authentification et autorisation applicative.
- [Configuration et confiance](/docs/domains/tls/configuration-and-trust/) décrit les valeurs par défaut, le choix des racines, les versions du protocole et la politique du fournisseur.
- [Certificats et identité](/docs/domains/tls/certificates-and-identity/) explique les vérifications de la chaîne et de l’identité attendue.
- [Identité du correspondant et SNI](/docs/domains/tls/peer-identity-and-sni/) distingue acheminement, authentification et choix du certificat.
- [Négociation et cycle de vie](/docs/domains/tls/handshake-and-lifecycle/) suit le passage de TCP aux données applicatives authentifiées.
- [Flux sécurisés](/docs/domains/tls/secure-streams/) couvre l’emprunt, les limites des transferts, les tampons et la progression partielle.
- [Délimitation des messages](/docs/domains/tls/message-framing/) reconstitue les messages applicatifs à partir de lectures partielles.
- [Ressources et performances](/docs/domains/tls/resources-and-performance/) distingue les limites par opération des budgets globaux de l’application.
- [Annulation et échéances](/docs/domains/tls/cancellation-and-deadlines/) explique les opérations interrompues et la réutilisation de la session.
- [Interruption et reprise](/docs/domains/tls/interruption-and-recovery/) compare les décisions de reprise selon l’opération et la phase du protocole.
- [Arrêt et troncature](/docs/domains/tls/shutdown-and-truncation/) distingue `close_notify` de la fin du flux TCP.
- [Propriété et concurrence](/docs/domains/tls/ownership-and-concurrency/) décrit le transfert du transport, les opérations simultanées et le nettoyage.
- [Fournisseur et plateformes](/docs/domains/tls/provider-and-platform/) traite d’OpenSSL, de l’édition de liens du SDK et des limites de validation.
- [Considérations de production](/docs/domains/tls/production-considerations/) traite du cycle de vie de la confiance et de la politique de ressources.
- [Garanties et limitations](/docs/domains/tls/guarantees-and-limitations/) résume le périmètre public avant l’adoption du domaine.
- [Dépannage](/docs/domains/tls/troubleshooting/) associe les échecs à leur signification de sécurité.
- [Référence API](/docs/reference/tls/) indexe chaque déclaration publique explicite et identité d’erreur.

## Code source

- [TlsChannel.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/TlsChannel.hpp)

## Documentation associée

- [Tls](/docs/reference/tls/)

## Spécifications et références externes

- [RFC 9846](https://www.rfc-editor.org/info/rfc9846/)
