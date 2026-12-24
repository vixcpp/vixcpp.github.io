# Référence API

La [référence des symboles TLS](/docs/reference/tls/) couvre chaque type, champ, fabrique, opération, valeur d’énumération de version et identité d’erreur `vix.tls` publics explicites des trois en-têtes distribués. `TlsConfig.hpp` définit la configuration et l’identité. `TlsChannel.hpp` définit l’association exclusive au transport et les entrées et sorties sécurisées. `Errors.hpp` définit les identités d’erreur à l’exécution. Les types internes de bail Network et d’OpenSSL ne sont pas des API d’extension publiques.

| Concept | Référence |
| --- | --- |
| Identité du client et confiance | [`PeerIdentity`](/docs/reference/tls/types/peeridentity/), [`TlsClientOptions`](/docs/reference/tls/types/tlsclientoptions/), [`TlsClientConfig`](/docs/reference/tls/types/tlsclientconfig/) |
| Certificat et clé du serveur | [`TlsServerOptions`](/docs/reference/tls/types/tlsserveroptions/), [`TlsServerConfig`](/docs/reference/tls/types/tlsserverconfig/) |
| Limites de version du protocole | [`TlsVersion`](/docs/reference/tls/enums/tlsversion/) |
| Flux sécurisé | [`TlsChannel`](/docs/reference/tls/types/tlschannel/) |
| Échecs | [Identités d’erreur TLS](/docs/reference/tls/errors/) |

Ces déclarations décrivent Vix 3.0.2. Utilisez les en-têtes du SDK correspondant à la version installée dans votre projet.

## Code source

- [TlsChannel.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/TlsChannel.hpp)

## Documentation associée

- [Tls](/docs/reference/tls/)

## Spécifications et références externes

- [RFC 9846](https://www.rfc-editor.org/info/rfc9846/)
