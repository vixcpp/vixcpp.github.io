## Identité du correspondant TLS et SNI {#peer-identity-and-sni}

Un client TLS doit savoir **quel service** il souhaite authentifier avant de se connecter. L’endpoint Network choisit la destination TCP ; [`PeerIdentity`](/docs/reference/tls/types/peeridentity/) choisit l’identité que le certificat doit prouver ; SNI demande au serveur de sélectionner un certificat pendant la négociation. Ces valeurs peuvent être liées, mais ne sont pas interchangeables.

| Valeur | Exemple | Rôle |
| --- | --- | --- |
| Endpoint TCP | `127.0.0.1:49152` | Acheminer la connexion. Network ne résout pas DNS pour TLS. |
| Identité de référence | DNS `peer.example` | Comparer au certificat après validation de la chaîne. |
| SNI | `peer.example` | Permettre au serveur de choisir un certificat ; ne l’authentifie pas. |
| Source de confiance | `certs/ca.pem` | Sélectionner l’autorité acceptée pour valider la chaîne. |

L’[exemple client/serveur local](/docs/domains/tls/#getting-started) se connecte à `127.0.0.1`, mais authentifie `peer.example`. Cela fonctionne car le certificat possède une entrée DNS correspondante dans ses noms alternatifs (SAN) et le client accorde explicitement sa confiance à l’autorité émettrice. Une entrée SAN DNS n’authentifie pas le serveur si le client choisit une identité IP : il faut alors une entrée SAN IP. Inversement, une entrée SAN correspondante sous une chaîne non approuvée est insuffisante.

### Identités DNS de référence {#peer-identity-and-sni--dns-reference-identities}

[`TlsClientConfig::create()`](/docs/reference/tls/types/tlsclientconfig/#create) refuse une entrée DNS vide, non ASCII, contenant NUL ou mal formée. Le validateur actuel accepte des labels séparés par des points, de 63 octets au plus chacun et 253 octets au total. Un label commence et finit par une lettre ou un chiffre ASCII ; un trait d’union intérieur est permis. Un point initial, final ou répété est refusé. Les noms internationalisés nécessitent une forme ASCII maîtrisée par l’application avant la configuration ; Vix ne réalise pas de conversion IDNA. Ces contrôles syntaxiques ne prouvent pas l’existence du nom dans DNS.

Pendant la négociation, OpenSSL compare le nom DNS aux entrées `dNSName` du SAN. La configuration actuelle désactive le repli vers le Common Name et la correspondance de wildcards partiels ; un certificat contenant uniquement un CN ne suffit pas. Les autres règles de wildcard dépendent de la vérification de nom configurée dans le fournisseur. Une différence d’identité produit [`peer_identity_mismatch`](/docs/reference/tls/errors/peer_identity_mismatch/) lorsque cette distinction est disponible.

### Identités IP de référence {#peer-identity-and-sni--ip-reference-identities}

Choisissez [`PeerIdentityKind::ip_address`](/docs/reference/tls/enums/peeridentitykind/#ip-address) pour une identité IPv4 ou IPv6 numérique. La valeur doit être acceptée par l’analyseur numérique de la plateforme ; une URL, un port, un suffixe de portée ou un nom DNS ne sont pas des identités IP ici. OpenSSL compare une entrée SAN IP, pas une entrée SAN DNS. Une adresse servant uniquement à acheminer une connexion authentifiée par nom DNS n’a pas besoin de figurer dans un SAN IP.

### SNI reste indépendant {#peer-identity-and-sni--sni-is-independent}

[`server_name`](/docs/reference/tls/types/tlsclientoptions/#server-name) accepte un nom DNS. S’il est absent et que l’identité de référence est DNS, cette identité sert de SNI. Une identité IP ne crée pas automatiquement de SNI. Un SNI explicite peut différer de `expected_peer`, par exemple si un déploiement sélectionne une configuration de certificat au moyen d’un autre nom ; le certificat reste comparé à `expected_peer`. Ne modifiez pas l’identité de référence simplement pour accepter un certificat inattendu.

TLS ne résout pas DNS et ne déduit pas la bonne identité de référence de l’adresse TCP. L’application doit obtenir l’identité attendue d’une configuration ou d’un contexte de protocole fiable et éviter d’accorder sa confiance à un certificat reçu sur une connexion non authentifiée.

### Code source {#peer-identity-and-sni--source-code}

- [Déclarations de l’identité et des options](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/TlsConfig.hpp).
- [Validation de l’identité et valeur par défaut de SNI](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/TlsConfig.cpp).

### Documentation associée {#peer-identity-and-sni--related-documentation}

- [Certificats et identité](/docs/domains/tls/#certificates-and-identity)
- [Configuration et confiance](/docs/domains/tls/#configuration-and-trust)
- [Échecs d’authentification](/docs/reference/tls/errors/authentication_failed/)

### Spécifications et références externes {#peer-identity-and-sni--specifications-and-external-references}

- [Identité du service, RFC 9525](https://www.rfc-editor.org/info/rfc9525/)
- [Extension SNI, RFC 6066](https://www.rfc-editor.org/info/rfc6066/)
- [Vérification des noms dans OpenSSL](https://docs.openssl.org/3.5/man3/SSL_set1_host/)
