## Garanties et limitations de TLS {#guarantees-and-limitations}

TLS protège un flux TCP Network après une négociation explicite. Le résultat de sécurité dépend du choix, par le client, de la bonne [identité de référence](/docs/reference/tls/types/peeridentity/) et des bonnes ancres de confiance. Une connexion TCP réussie ou la création d’un canal ne constituent pas une authentification. Une négociation cliente réussie valide la chaîne du certificat serveur selon la politique de confiance configurée et vérifie l’identité DNS ou IP attendue. Une négociation serveur réussie établit une session chiffrée avec le certificat serveur configuré ; l’API serveur publique n’authentifie pas le client.

### Capacités publiques {#guarantees-and-limitations--public-capabilities}

| Capacité | Limite du contrat |
| --- | --- |
| Canaux client et serveur | Un [`TlsChannel`](/docs/reference/tls/types/tlschannel/) possède une connexion TCP Network établie. |
| TLS 1.2 et 1.3 | [`TlsVersion`](/docs/reference/tls/enums/tlsversion/) borne la négociation ; le pair et OpenSSL doivent accepter une version commune. |
| Confiance | Emplacements de vérification par défaut d’OpenSSL et/ou fichier PEM d’autorités explicite. L’API ne permet pas de désactiver les vérifications cliente de chaîne ou d’identité DNS/IP. |
| Données | Un flux d’octets protégé, avec une lecture logique et une écriture logique actives ensemble. La délimitation des messages revient à l’application. |
| Contrôle | Les opérations Network acceptent annulation et échéance monotone. Ces issues n’annulent pas les octets déjà transmis. |
| Fermeture | La réussite de `shutdown()` public exige les deux alertes TLS `close_notify`. `close()` est abortif. Une fin TCP avant l’alerte distante constitue une troncature. |

### Responsabilités de l’application {#guarantees-and-limitations--application-responsibilities}

Choisissez et authentifiez les éléments de confiance indépendamment de la connexion vérifiée. Définissez l’autorisation et les frontières des messages, rejetez les entrées trop grandes ou mal formées, bornez les connexions acceptées et les files applicatives, puis fixez une échéance adaptée à chaque phase. Gardez les tampons empruntés en vie jusqu’à l’achèvement terminal et coordonnez les accès concurrents aux handles et aux données applicatives. Protégez les identifiants et le contenu déchiffré sur disque et dans les journaux. Un accusé de réception applicatif est nécessaire si le traitement ou la conservation par le pair importent : un [`send()`](/docs/reference/tls/types/tlschannel/#send) réussi n’établit que l’acceptation locale des données chiffrées émises par Network.

### Hors de l’API publique {#guarantees-and-limitations--outside-the-public-api}

Les en-têtes n’exposent ni demande de certificat client mTLS, ni sélection ALPN, ni épinglage de certificat, ni politique CRL/OCSP configurable, ni ACME ou renouvellement automatique, ni sélection arbitraire des suites cryptographiques, ni DTLS, QUIC, résolution DNS, interface cryptographique générale ou commutateur désactivant la vérification du serveur. OpenSSL peut gérer certains de ces mécanismes en interne ; ils ne constituent pas des contrats TLS configurables de Vix. La reprise de session et les données précoces ne disposent pas de commande publique ici. TLS ne fournit ni autorisation applicative, ni délimitation des messages, ni chiffrement du stockage, ni isolation contre le déni de service.

### Disponibilité et qualification {#guarantees-and-limitations--availability-and-qualification}

Le composant TLS publié se sélectionne séparément dans le SDK natif. Le code source stable le construit avec OpenSSL 3.5.9 ou une version ultérieure de la série 3.5 et un fournisseur Network sous Linux, macOS ou Windows. La configuration de construction exclut Android et WASI. Une voie de construction ne prouve pas un comportement de sécurité équivalent sur tous les hôtes. Consultez le [support des plateformes](/docs/domains/tls/#provider-and-platform) pour la portée des qualifications et les [considérations de production](/docs/domains/tls/#production-considerations) pour la politique d’exploitation. Aucune certification FIPS, limite globale de ressources, équité, échéance en temps réel dur ni reprise universellement sûre n’est promise.

### Code source {#guarantees-and-limitations--source-code}

- [Déclarations publiques TLS](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/TlsChannel.hpp).
- [Dépendances de construction TLS](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/CMakeLists.txt).

### Documentation associée {#guarantees-and-limitations--related-documentation}

- [Modèle de sécurité](/docs/domains/tls/#security-model)
- [Certificats et identité](/docs/domains/tls/#certificates-and-identity)
- [Fermeture et troncature](/docs/domains/tls/#shutdown-and-truncation)
- [Référence API TLS](/docs/reference/tls/)

### Spécifications et références externes {#guarantees-and-limitations--specifications-and-external-references}

- [TLS 1.3, RFC 9846](https://www.rfc-editor.org/info/rfc9846/)
- [Identité du service, RFC 9525](https://www.rfc-editor.org/info/rfc9525/)
