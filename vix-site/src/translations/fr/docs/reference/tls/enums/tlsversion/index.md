# vix::tls::TlsVersion

**En-tête :** `<vix/tls/TlsConfig.hpp>`

**Espace de noms :** `vix::tls`

Définit la plage de versions TLS permises dans [`TlsClientOptions`](/docs/reference/tls/types/tlsclientoptions/) ou [`TlsServerOptions`](/docs/reference/tls/types/tlsserveroptions/). N’indique pas la version négociée par une connexion donnée.

## Déclaration

```cpp
enum class TlsVersion
{
    tls_1_2,
    tls_1_3
};
```

| Valeur | Signification |
| --- | --- |
| `tls_1_2` | Limite de version TLS 1.2. |
| `tls_1_3` | Limite de version TLS 1.3. |

### tls_1_2

Autorise TLS 1.2 si cette version se trouve dans la plage minimale et maximale configurée.

### tls_1_3

Autorise TLS 1.3 si cette version se trouve dans la plage minimale et maximale configurée.

Les options client et serveur ont par défaut `tls_1_2` comme minimum et `tls_1_3` comme maximum. La création de configuration refuse une plage inversée ou une valeur d’énumération qui ne correspond pas à une version prise en charge par le fournisseur. Une configuration réussie exige encore un pair compatible et une négociation réussie. La plage choisie borne la politique ; elle ne promet pas que chaque version de cette plage sera négociée avec tous les pairs ou toutes les installations du fournisseur.

## Exemple

```cpp
vix::tls::TlsClientOptions options;
options.expected_peer = {
    vix::tls::PeerIdentityKind::dns_name,
    "peer.example"
};
options.minimum_version = vix::tls::TlsVersion::tls_1_3;
options.maximum_version = vix::tls::TlsVersion::tls_1_3;
```

Cette configuration demande uniquement TLS 1.3. `TlsClientConfig::create()` exige encore des racines de confiance utilisables et la négociation ultérieure doit authentifier `peer.example`.

## Code source

- [TlsConfig.hpp, lignes 17–57](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/include/vix/tls/TlsConfig.hpp#L17-L57) déclare les valeurs et les options par défaut.
- [TlsConfig.cpp, lignes 75–95](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/TlsConfig.cpp#L75-L95) valide et applique les limites.

## Documentation associée

- [Configuration et confiance TLS](/docs/domains/tls/configuration-and-trust/)
- [TlsClientConfig](/docs/reference/tls/types/tlsclientconfig/)
- [TlsServerConfig](/docs/reference/tls/types/tlsserverconfig/)

## Spécifications et références externes

- [TLS 1.3, RFC 9846](https://www.rfc-editor.org/info/rfc9846/) décrit la spécification actuelle de TLS 1.3. Cette référence n’implique pas que Vix expose toutes les fonctions du protocole.
- [TLS 1.2, RFC 5246](https://www.rfc-editor.org/info/rfc5246/) est la spécification historique de TLS 1.2, remplacée par la RFC 9846. Vix expose toujours TLS 1.2 comme limite de négociation.
