# vix::tls::PeerIdentity

**En-tête :** `<vix/tls/TlsConfig.hpp>` · **Espace de noms :** `vix::tls`

Identité de référence possédée par le client pour vérifier le certificat du pair. La destination réseau et le nom SNI facultatif sont des valeurs distinctes.

## Déclaration et membres publics

```cpp
struct PeerIdentity
{
    PeerIdentityKind kind{PeerIdentityKind::dns_name};
    std::string value;
};
```

| Membre | Contrat observable |
| --- | --- |
| [`PeerIdentityKind kind{PeerIdentityKind::dns_name};`](#kind) | Choisit la vérification DNS ou IP ; DNS est la valeur par défaut. |
| [`std::string value;`](#value) | Identité de référence possédée par cette structure. Elle doit être un nom DNS ou une adresse IP numérique valide selon `kind` avant la création de la configuration client. |

### Type

```cpp
PeerIdentityKind kind{PeerIdentityKind::dns_name};
```

Choisit la vérification DNS ou IP ; DNS est la valeur par défaut.

### Valeur

```cpp
std::string value;
```

Identité de référence possédée par cette structure. Elle doit être un nom DNS ou une adresse IP numérique valide selon `kind` avant la création de la configuration client.

## Contrat

La structure possède sa chaîne et peut être copiée ou déplacée selon la sémantique de valeur ordinaire du C++. `TlsClientConfig::create()` valide la valeur et la copie ou la déplace dans la configuration du fournisseur. La négociation effectue la vérification configurée du certificat ; construire cette valeur ne déclenche aucune opération réseau ou cryptographique. Une valeur par défaut vide est invalide pour la création d’une configuration client.

## Validation et sécurité

La valeur construite par défaut possède un nom DNS vide et ne constitue pas une identité cliente valide. Affecter `kind` et `value` ne fait que construire une valeur ; `TlsClientConfig::create()` la valide. Choisissez l’identité du service dans un contexte applicatif fiable avant la connexion. Une identité IP numérique exige un SAN IP correspondant ; une identité DNS exige un SAN DNS. Une chaîne valide ne prouve pas qu’un certificat est approuvé.

## Propriété et sécurité des threads

La structure possède son `std::string` et dispose des opérations de valeur implicites de copie, déplacement et destruction. Les accès concurrents à la même instance mutable exigent une synchronisation applicative. La création d’une configuration consomme ou copie la valeur ; elle n’emprunte pas la chaîne d’origine.

## Exemple

Pour un certificat dont le nom alternatif DNS du sujet est `peer.example`, fournissez ce nom comme identité de référence :

```cpp
vix::tls::PeerIdentity peer{
    vix::tls::PeerIdentityKind::dns_name,
    "peer.example"
};
```

Cette valeur n’effectue aucune vérification. Affectez-la à `TlsClientOptions::expected_peer` lors de la création d’une configuration client. Consultez [certificats et identité](/docs/domains/tls/certificates-and-identity/).

## Code source

- [TlsConfig.hpp, lignes 29–33](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/TlsConfig.hpp#L29-L33) déclare le type valeur.
- [TlsConfig.cpp, lignes 28–73 and 117–158](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/TlsConfig.cpp#L28-L158) valide et conserve l’identité de référence.

## Documentation associée

- [Concepts de TLS](/docs/domains/tls/certificates-and-identity/)
- [Référence API de TLS](/docs/reference/tls/)
- [PeerIdentityKind](/docs/reference/tls/enums/peeridentitykind/)
- [TlsClientOptions](/docs/reference/tls/types/tlsclientoptions/)
