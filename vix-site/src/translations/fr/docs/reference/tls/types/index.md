# Types TLS

Les types de configuration décrivent la confiance, l’identité du pair, les éléments d’identification et les versions du protocole acceptables. [`TlsChannel`](/docs/reference/tls/types/tlschannel/) associe une configuration à une connexion TCP Network établie et possède la session TLS résultante. Sa négociation doit s’achever avant l’échange de données applicatives.

| Type public | Responsabilité |
| --- | --- |
| [`PeerIdentity`](/docs/reference/tls/types/peeridentity/) | Possède l’identité DNS ou IP attendue du client. |
| [`TlsClientOptions`](/docs/reference/tls/types/tlsclientoptions/) | Fournit les options de confiance, d’identité, de SNI et de version côté client. |
| [`TlsServerOptions`](/docs/reference/tls/types/tlsserveroptions/) | Fournit les options de certificat, de clé et de version côté serveur. |
| [`TlsClientConfig`](/docs/reference/tls/types/tlsclientconfig/) | Possède la configuration validée du fournisseur côté client. |
| [`TlsServerConfig`](/docs/reference/tls/types/tlsserverconfig/) | Possède la configuration validée du fournisseur côté serveur. |
| [`TlsChannel`](/docs/reference/tls/types/tlschannel/) | Possède exclusivement un transport TCP et une session TLS. |

Les structures `Options` sont des valeurs. Leur construction ne charge pas les éléments d’identification et ne vérifie pas le pair. Leurs fabriques `create()` valident la configuration et retournent des valeurs [`vix::Result`](/docs/reference/standard/types/result/). L’authentification se produit pendant la négociation du canal client.

## Code source

- [TlsConfig.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/TlsConfig.hpp) déclare les types d’identité, d’options et de configuration.
- [TlsChannel.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/TlsChannel.hpp) déclare le canal et ses opérations.

## Documentation associée

- [Négociation et cycle de vie TLS](/docs/domains/tls/handshake-and-lifecycle/)
- [Modèle de sécurité TLS](/docs/domains/tls/security-model/)
- [Référence API de TLS](/docs/reference/tls/)
