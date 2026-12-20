# Référence API de TLS

Cette référence couvre les déclarations TLS publiques de `<vix/tls/TlsConfig.hpp>`, `<vix/tls/TlsChannel.hpp>` et `<vix/tls/Errors.hpp>` à la révision source examinée `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`. La révision du CLI installé et la version du fournisseur sont enregistrées séparément dans le rapport technique. Le pilote du fournisseur, l’état du contexte et les types de bail de transport Network sont des éléments internes de l’implémentation.

- [Types](/docs/reference/tls/types/)
- [Énumérations](/docs/reference/tls/enums/)
- [Identités d’erreur](/docs/reference/tls/errors/)

La séquence habituelle consiste à créer une configuration client ou serveur, établir une connexion TCP Network, transférer cette connexion dans un [`TlsChannel`](/docs/reference/tls/types/tlschannel/), puis achever la négociation avant d’échanger des données applicatives. Une configuration client exige une identité du pair attendue et une source de confiance. La seule création du canal n’authentifie pas le pair. Les pages des opérations du canal précisent les exigences de durée de vie des tampons, d’achèvement, d’annulation et d’arrêt.

## Code source

- [TlsConfig.hpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsConfig.hpp) déclare les types d’identité, de version, d’options et de configuration.
- [TlsChannel.hpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsChannel.hpp) déclare les opérations de création du canal et de communication.
- [Errors.hpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/Errors.hpp) déclare les identités d’erreur TLS à l’exécution.

## Documentation associée

- [Présentation de TLS](/docs/domains/tls/)
- [Modèle de sécurité TLS](/docs/domains/tls/security-model/)
- [Configuration et confiance TLS](/docs/domains/tls/configuration-and-trust/)
- [Référence API de Network](/docs/reference/network/)
- [Référence API de Standard](/docs/reference/standard/)

## Spécifications et références externes

- [TLS 1.3, RFC 9846](https://www.rfc-editor.org/info/rfc9846/) spécifie le protocole sans impliquer que cette référence couvre toutes ses fonctions.
- [Documentation OpenSSL 3.5](https://docs.openssl.org/3.5/) décrit la famille de fournisseurs sous-jacente ; la version réellement installée dépend de l’environnement.
