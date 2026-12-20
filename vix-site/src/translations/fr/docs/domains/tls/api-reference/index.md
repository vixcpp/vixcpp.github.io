# Référence API

La [référence des symboles TLS](/docs/reference/tls/) couvre chaque type, champ, fabrique, opération, valeur d’énumération de version et identité d’erreur `vix.tls` publics explicites des trois en-têtes distribués. `TlsConfig.hpp` définit la configuration et l’identité. `TlsChannel.hpp` définit l’association exclusive au transport et les entrées et sorties sécurisées. `Errors.hpp` définit les identités d’erreur à l’exécution. Les types internes de bail Network et d’OpenSSL ne sont pas des API d’extension publiques.

| Concept | Référence |
| --- | --- |
| Identité du client et confiance | [`PeerIdentity`](/docs/reference/tls/types/peeridentity/), [`TlsClientOptions`](/docs/reference/tls/types/tlsclientoptions/), [`TlsClientConfig`](/docs/reference/tls/types/tlsclientconfig/) |
| Certificat et clé du serveur | [`TlsServerOptions`](/docs/reference/tls/types/tlsserveroptions/), [`TlsServerConfig`](/docs/reference/tls/types/tlsserverconfig/) |
| Limites de version du protocole | [`TlsVersion`](/docs/reference/tls/enums/tlsversion/) |
| Flux sécurisé | [`TlsChannel`](/docs/reference/tls/types/tlschannel/) |
| Échecs | [Identités d’erreur TLS](/docs/reference/tls/errors/) |

La référence est liée à la révision source indiquée dans la [présentation](/docs/domains/tls/). Utilisez les en-têtes du SDK correspondant à la version installée pour connaître l’interface appelable exacte.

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
