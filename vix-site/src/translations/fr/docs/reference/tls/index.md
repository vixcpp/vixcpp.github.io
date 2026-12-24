# Référence API de TLS

L’API TLS de Vix 3.0.2 est déclarée dans `<vix/tls/TlsConfig.hpp>`, `<vix/tls/TlsChannel.hpp>` et `<vix/tls/Errors.hpp>`. Elle comprend six types publics, deux énumérations et onze identités d’erreur dans `vix::tls`. Le pilote du fournisseur, l’état du contexte et les types privés de propriété du transport Network sont internes à l’implémentation.

- [Types](/docs/reference/tls/types/)
- [Énumérations](/docs/reference/tls/enums/)
- [Identités d’erreur](/docs/reference/tls/errors/)

La séquence habituelle consiste à créer une configuration client ou serveur, établir une connexion TCP Network, transférer cette connexion dans un [`TlsChannel`](/docs/reference/tls/types/tlschannel/), puis achever la négociation avant d’échanger des données applicatives. Une configuration client exige une identité du pair attendue et une source de confiance. La seule création du canal n’authentifie pas le pair. Les pages des opérations du canal précisent les exigences de durée de vie des tampons, d’achèvement, d’annulation et d’arrêt.

## Code source

- [TlsConfig.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/TlsConfig.hpp) déclare les types d’identité, de version, d’options et de configuration.
- [TlsChannel.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/TlsChannel.hpp) déclare les opérations de création du canal et de communication.
- [Errors.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/Errors.hpp) déclare les identités d’erreur TLS à l’exécution.

## Documentation associée

- [Présentation de TLS](/docs/domains/tls/)
- [Modèle de sécurité TLS](/docs/domains/tls/security-model/)
- [Configuration et confiance TLS](/docs/domains/tls/configuration-and-trust/)
- [Référence API de Network](/docs/reference/network/)
- [Référence API de Standard](/docs/reference/standard/)

## Spécifications et références externes

- [TLS 1.3, RFC 9846](https://www.rfc-editor.org/info/rfc9846/) spécifie le protocole sans impliquer que cette référence couvre toutes ses fonctions.
- [Documentation OpenSSL 3.5](https://docs.openssl.org/3.5/) décrit la famille de fournisseurs sous-jacente ; la version réellement installée dépend de l’environnement.
