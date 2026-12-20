# Certificats et identité du pair

Un certificat X.509 final associe une clé publique à des identifiants et à des contraintes de validité. Un certificat intermédiaire peut relier ce certificat à une racine. Une ancre de confiance est acceptée parce que le client l’a volontairement installée ou choisie, non parce qu’elle figurait dans une chaîne fournie par le pair. OpenSSL valide la chaîne selon les racines chargées et sa politique de certificats pendant la négociation. L’application fournit l’identité de référence attendue ; une chaîne valide pour une autre identité est refusée.

[`PeerIdentity`](/docs/reference/tls/types/peeridentity/) possède un [`kind`](/docs/reference/tls/types/peeridentity/#kind) `dns_name` ou `ip_address` et une [`value`](/docs/reference/tls/types/peeridentity/#value). Une entrée DNS doit être une suite non vide d’étiquettes ASCII, d’au plus 253 octets au total et 63 octets par étiquette, avec des caractères alphanumériques aux extrémités et des traits d’union uniquement à l’intérieur. L’implémentation refuse les caractères NUL intégrés, les points initiaux ou finaux, les étiquettes vides et les autres caractères. Une entrée IP doit être analysable comme adresse numérique IPv4 ou IPv6. Cette validation syntaxique ne résout pas les noms DNS et ne découvre pas les services. L’implémentation configure en conséquence la vérification OpenSSL du nom DNS ou de l’adresse IP dans le nom alternatif du sujet. Pour les noms DNS, elle désactive le repli sur le Common Name du sujet et les jokers partiels ; les autres règles de jokers d’OpenSSL s’appliquent encore.

```text
TCP endpoint:     127.0.0.1:port       where to connect
SNI:              peer.example         optional name sent to choose a certificate
expected_peer:    peer.example         identity that must match the certificate
trusted root:     local CA certificate  authority selected by the client
```

Ces valeurs remplissent des rôles différents. Le SNI n’authentifie pas un certificat. Une connexion IP peut légitimement attendre une identité DNS si l’application connaît cette identité ; une identité de référence IP exige au contraire une entrée IP correspondante. Une discordance est signalée par [`peer_identity_mismatch`](/docs/reference/tls/errors/peer_identity_mismatch/) ; une chaîne refusée selon la politique de confiance configurée est classée [`authentication_failed`](/docs/reference/tls/errors/authentication_failed/) lorsque OpenSSL permet cette distinction. Des échecs du fournisseur ou du protocole peuvent également survenir : examinez donc l’achèvement réel.

L’identité de référence et l’ancre de confiance choisie sont deux options client distinctes. Par exemple, un client qui attend `peer.example` et ne fait volontairement confiance qu’à une autorité de certification locale au projet peut les configurer ensemble :

```cpp
vix::tls::TlsClientOptions options;
options.expected_peer = {vix::tls::PeerIdentityKind::dns_name, "peer.example"};
options.ca_file = "certs/ca.pem";
options.use_system_trust = false;
```

Ce fragment requiert `<vix/tls/TlsConfig.hpp>` et a été vérifié syntaxiquement avec le SDK installé. Le fichier de l’autorité de certification doit provenir d’une source digne de confiance ; ces affectations ne le chargent pas et n’authentifient pas un pair. [`TlsClientConfig::create()`](/docs/reference/tls/types/tlsclientconfig/#create) charge le matériel de confiance, et la [négociation](/docs/domains/tls/handshake-and-lifecycle/) vérifie le pair.

OpenSSL vérifie les périodes de validité lors de la vérification du chemin de certification. Cela dépend d’une horloge système correcte. L’API publique ne configure ni CRL ni OCSP et ne promet aucune vérification de révocation. Un certificat accepté selon les racines configurées peut encore ne pas convenir à l’objectif de l’application. Celle-ci est responsable de l’origine des racines, de leur renouvellement, de la protection des clés et de sa politique d’autorisation. La [RFC 5280](https://www.rfc-editor.org/info/rfc5280/) définit les concepts de chemins PKIX ; la [RFC 9525](https://www.rfc-editor.org/info/rfc9525/) décrit l’identité de service. Vix implémente les vérifications DNS/IP plus restreintes décrites ci-dessus.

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
