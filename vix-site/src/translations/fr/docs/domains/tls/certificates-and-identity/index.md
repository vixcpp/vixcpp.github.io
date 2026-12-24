## Certificats et identité du pair {#certificates-and-identity}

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

Ce fragment requiert `<vix/tls/TlsConfig.hpp>` et a été vérifié syntaxiquement avec le SDK installé. Le fichier de l’autorité de certification doit provenir d’une source digne de confiance ; ces affectations ne le chargent pas et n’authentifient pas un pair. [`TlsClientConfig::create()`](/docs/reference/tls/types/tlsclientconfig/#create) charge le matériel de confiance, et la [négociation](/docs/domains/tls/#handshake-and-lifecycle) vérifie le pair.

OpenSSL vérifie les périodes de validité lors de la vérification du chemin de certification. Cela dépend d’une horloge système correcte. L’API publique ne configure ni CRL ni OCSP et ne promet aucune vérification de révocation. Un certificat accepté selon les racines configurées peut encore ne pas convenir à l’objectif de l’application. Celle-ci est responsable de l’origine des racines, de leur renouvellement, de la protection des clés et de sa politique d’autorisation. La [RFC 5280](https://www.rfc-editor.org/info/rfc5280/) définit les concepts de chemins PKIX ; la [RFC 9525](https://www.rfc-editor.org/info/rfc9525/) décrit l’identité de service. Vix implémente les vérifications DNS/IP plus restreintes décrites ci-dessus.

### Chaîne de certification et ancre de confiance {#certificates-and-identity--certificate-chain-and-trust-anchor}

Un certificat terminal serveur associe une clé publique à des identités et des contraintes de validité. Le certificat de son autorité intermédiaire peut être suivi d’autres intermédiaires jusqu’à une racine de confiance. Le client n’approuve **pas** une racine du seul fait que le serveur l’a transmise ; elle doit venir de la source de confiance qu’il a choisie. La validation de la chaîne vérifie signatures, périodes de validité et contraintes applicables selon la politique OpenSSL. La validation de l’identité compare ensuite l’identité DNS ou IP de référence au SAN approprié. Les deux contrôles sont nécessaires.

```text
Trusted root CA -> intermediate CA -> server leaf -> expected DNS/IP identity
```

Une demande de signature de certificat (CSR) est transmise à une autorité émettrice ; ce n’est pas un certificat accepté par un client TLS. Un certificat auto-signé peut servir d’ancre privée installée délibérément pour le développement, mais sa réception sur une connexion non authentifiée ne lui confère aucune confiance. Les contrôles de validité exigent une horloge hôte significative. Les options publiques de Vix n’exposent aucune politique CRL, OCSP ou d’épinglage ; ne supposez pas qu’une validation de chaîne réussie prouve une vérification de révocation.

### Fichiers acceptés par Vix {#certificates-and-identity--files-accepted-by-vix}

`TlsServerOptions::certificate_chain_file` est chargé par OpenSSL comme une chaîne de certificats PEM : certificat terminal d’abord, puis certificats des autorités intermédiaires dans l’ordre de la chaîne. `private_key_file` est chargé comme une clé privée PEM et comparé au certificat. Côté client, `ca_file` charge du matériel de confiance PEM. Vix n’expose ni tous les formats d’OpenSSL, ni callback interactif de mot de passe pour la clé, ni rechargement automatique des fichiers d’identifiants. Protégez l’accès aux clés privées et gardez-les hors du contrôle de version. Le [projet des premiers pas](/docs/domains/tls/#getting-started) crée localement une autorité et un certificat serveur jetables sans ajouter l’autorité à la confiance du système.

Un certificat expiré ou pas encore valide est refusé par la vérification du fournisseur si l’horloge est correcte. Un intermédiaire absent peut empêcher la construction de la chaîne. Une clé serveur incompatible fait échouer la création de la configuration avec [`invalid_configuration`](/docs/reference/tls/errors/invalid_configuration/). Un client peut charger un fichier de confiance avec succès, puis rejeter le serveur pendant la négociation parce que sa chaîne ou son identité est incorrecte. Dans aucun de ces cas il ne faut désactiver la vérification pour contourner le problème.

### Code source {#certificates-and-identity--source-code}

- [TlsConfig.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/TlsConfig.cpp)

### Documentation associée {#certificates-and-identity--related-documentation}

- [Peer identity and sni](/docs/domains/tls/#peer-identity-and-sni)

### Spécifications et références externes {#certificates-and-identity--specifications-and-external-references}

- [RFC 5280](https://www.rfc-editor.org/info/rfc5280/)
