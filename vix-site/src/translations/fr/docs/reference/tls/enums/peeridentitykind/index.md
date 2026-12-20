# vix::tls::PeerIdentityKind

**En-tête :** `<vix/tls/TlsConfig.hpp>`

**Espace de noms :** `vix::tls`

Choisit le type d’identité de référence qu’un client TLS compare au certificat du pair. La valeur d’énumération est conservée dans [`PeerIdentity::kind`](/docs/reference/tls/types/peeridentity/) ; sa construction n’effectue aucune vérification.

## Déclaration

```cpp
enum class PeerIdentityKind
{
    dns_name,
    ip_address
};
```

| Valeur | Signification |
| --- | --- |
| `dns_name` | Traite `PeerIdentity::value` comme nom DNS de référence et configure la vérification DNS du fournisseur. C’est le type par défaut. |
| `ip_address` | Traite `PeerIdentity::value` comme adresse IPv4 ou IPv6 numérique de référence et configure la vérification IP du fournisseur. |

### dns_name

Utilisez cette valeur si le certificat doit correspondre à un nom DNS attendu.

### ip_address

Utilisez cette valeur si le certificat doit correspondre à une adresse IP numérique attendue.

[`TlsClientConfig::create()`](/docs/reference/tls/types/tlsclientconfig/) refuse un nom DNS invalide, une valeur IP non numérique en mode IP et les valeurs hors de cette énumération. Une identité de référence valide est obligatoire ; l’adresse réseau, le nom SNI et l’identité à vérifier jouent des rôles distincts. En mode DNS, si `server_name` est absent, l’implémentation utilise l’identité DNS attendue comme nom SNI. Définir le SNI seul ne choisit ni ne remplace la vérification d’identité du certificat.

## Exemple

```cpp
vix::tls::PeerIdentity expected{
    vix::tls::PeerIdentityKind::ip_address,
    "127.0.0.1"
};

vix::tls::TlsClientOptions options;
options.expected_peer = expected;
```

Le certificat du pair doit contenir une identité d’adresse IP correspondant à `127.0.0.1` pour que la vérification réussisse. Construire `options` ne contacte pas de pair ; la vérification a lieu pendant la négociation TLS après création de la configuration client et du canal.

## Code source

- [TlsConfig.hpp, lignes 23–32](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsConfig.hpp#L23-L32) déclare l’énumération et sa structure conteneur.
- [TlsConfig.cpp, lignes 117–158](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/TlsConfig.cpp#L117-L158) valide le choix et conserve l’identité attendue.
- [OpenSslDriver.cpp, lignes 112–127](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/OpenSslDriver.cpp#L112-L127) configure la vérification d’identité DNS ou IP du fournisseur.

## Documentation associée

- [PeerIdentity](/docs/reference/tls/types/peeridentity/)
- [TlsClientOptions](/docs/reference/tls/types/tlsclientoptions/)
- [Certificats et identité](/docs/domains/tls/certificates-and-identity/)
